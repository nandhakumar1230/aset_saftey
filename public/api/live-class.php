<?php
declare(strict_types=1);

/**
 * ASET College - Live Class Google Meet API Handler (cPanel PHP)
 * Routes:
 *   GET  /api/live-class/active       -> ?action=active
 *   POST /api/live-class/start        -> ?action=start
 *   POST /api/live-class/{id}/end     -> ?action=end&id={id}
 *   POST /api/live-class/{id}/join    -> ?action=join&id={id}
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function lc_respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function lc_load_env(): array
{
    $env = [];
    foreach ([__DIR__ . '/.env', __DIR__ . '/../.env', dirname(__DIR__, 2) . '/.env'] as $p) {
        if (file_exists($p) && is_readable($p)) {
            $lines = file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            if ($lines !== false) {
                foreach ($lines as $line) {
                    $line = trim($line);
                    if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) continue;
                    [$k, $v] = explode('=', $line, 2);
                    $env[trim($k)] = trim($v, " \t\n\r\0\x0B\"'");
                }
            }
            break;
        }
    }
    return $env;
}

function lc_load_config(): array
{
    foreach ([__DIR__ . '/db-config.php', __DIR__ . '/../db-config.php'] as $cf) {
        if (file_exists($cf)) {
            $res = include $cf;
            if (is_array($res)) return $res;
        }
    }
    return [];
}

function lc_db(array $cfg, array $env): PDO
{
    $host = (string)($cfg['host'] ?? (getenv('DB_HOST') ?: ($env['DB_HOST'] ?? 'localhost')));
    $port = (int)($cfg['port'] ?? (getenv('DB_PORT') ?: ($env['DB_PORT'] ?? 3306)));
    $user = (string)($cfg['user'] ?? (getenv('DB_USER') ?: ($env['DB_USER'] ?? 'root')));
    $pass = (string)($cfg['password'] ?? (getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : ($env['DB_PASSWORD'] ?? '')));
    $dbName = (string)($cfg['database'] ?? (getenv('DB_NAME') ?: ($env['DB_NAME'] ?? '')));

    if ($dbName === '') {
        lc_respond(503, ['ok' => false, 'error' => 'Database is not configured in api/db-config.php or .env']);
    }

    $hosts = array_values(array_unique([$host, $host === 'localhost' ? '127.0.0.1' : 'localhost']));
    $lastErr = 'Connection failed';
    foreach ($hosts as $h) {
        try {
            return new PDO("mysql:host={$h};port={$port};dbname={$dbName};charset=utf8mb4", $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_TIMEOUT => 5,
            ]);
        } catch (Throwable $e) {
            $lastErr = $e->getMessage();
        }
    }
    lc_respond(503, ['ok' => false, 'error' => 'Database connection failed: ' . $lastErr]);
}

function lc_uuid(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

function lc_now(): string
{
    return gmdate('Y-m-d H:i:s.000');
}

function lc_http_json(string $url, array $headers, string $body): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_POSTFIELDS => $body,
        CURLOPT_TIMEOUT => 15,
    ]);
    $raw = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);

    if ($raw === false) {
        throw new RuntimeException('cURL error: ' . $err);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        throw new RuntimeException("Unexpected response (HTTP {$code}): {$raw}");
    }
    return [$code, $decoded];
}

function lc_create_meet_space(array $cfg, array $env): array
{
    $gm = is_array($cfg['google_meet'] ?? null) ? $cfg['google_meet'] : [];
    $clientId = trim((string)($gm['client_id'] ?? (getenv('GOOGLE_CLIENT_ID') ?: ($env['GOOGLE_CLIENT_ID'] ?? ''))));
    $clientSecret = trim((string)($gm['client_secret'] ?? (getenv('GOOGLE_CLIENT_SECRET') ?: ($env['GOOGLE_CLIENT_SECRET'] ?? ''))));
    $refreshToken = trim((string)($gm['refresh_token'] ?? (getenv('GOOGLE_REFRESH_TOKEN') ?: ($env['GOOGLE_REFRESH_TOKEN'] ?? ''))));

    if ($clientId === '' || $clientSecret === '' || $refreshToken === '' || str_starts_with($refreshToken, 'your_')) {
        throw new RuntimeException('Google Meet API credentials are not configured in api/db-config.php or .env.');
    }

    $tokenBody = http_build_query([
        'client_id' => $clientId,
        'client_secret' => $clientSecret,
        'refresh_token' => $refreshToken,
        'grant_type' => 'refresh_token',
    ]);
    [$tokCode, $tokData] = lc_http_json(
        'https://oauth2.googleapis.com/token',
        ['Content-Type: application/x-www-form-urlencoded'],
        $tokenBody
    );
    if ($tokCode >= 400 || empty($tokData['access_token'])) {
        $msg = $tokData['error_description'] ?? ($tokData['error'] ?? 'OAuth token refresh failed');
        throw new RuntimeException('Google OAuth error: ' . $msg);
    }

    [$meetCode, $meetData] = lc_http_json(
        'https://meet.googleapis.com/v2/spaces',
        [
            'Authorization: Bearer ' . $tokData['access_token'],
            'Content-Type: application/json',
        ],
        json_encode(['config' => ['accessType' => 'OPEN']])
    );
    if ($meetCode >= 400 || empty($meetData['meetingUri']) || empty($meetData['name'])) {
        $msg = $meetData['error']['message'] ?? 'Google Meet space creation failed';
        throw new RuntimeException($msg);
    }

    return [
        'meetingUri' => (string)$meetData['meetingUri'],
        'spaceName' => (string)$meetData['name'],
    ];
}

$action = trim((string)($_GET['action'] ?? ''));
$id = trim((string)($_GET['id'] ?? ''));
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$cfg = lc_load_config();
$env = lc_load_env();

if ($action === 'active' && $method === 'GET') {
    $pdo = lc_db($cfg, $env);
    $stmt = $pdo->query("SELECT id, title, meeting_uri, space_name, status, created_at, ended_at FROM live_classes WHERE status = 'LIVE' ORDER BY created_at DESC");
    $rows = $stmt->fetchAll();
    lc_respond(200, ['ok' => true, 'classes' => $rows]);
}

if ($action === 'start' && $method === 'POST') {
    $raw = file_get_contents('php://input');
    $payload = $raw ? json_decode($raw, true) : [];
    $title = is_array($payload) && is_string($payload['title'] ?? null) && trim($payload['title']) !== ''
        ? mb_substr(trim($payload['title']), 0, 255)
        : 'Live Session';

    $pdo = lc_db($cfg, $env);
    try {
        $space = lc_create_meet_space($cfg, $env);
    } catch (Throwable $e) {
        lc_respond(503, ['ok' => false, 'error' => $e->getMessage()]);
    }

    $newId = lc_uuid();
    $createdAt = lc_now();
    $stmt = $pdo->prepare('INSERT INTO live_classes (id, title, meeting_uri, space_name, status, created_at, ended_at) VALUES (?, ?, ?, ?, ?, ?, NULL)');
    $stmt->execute([$newId, $title, $space['meetingUri'], $space['spaceName'], 'LIVE', $createdAt]);

    lc_respond(201, [
        'ok' => true,
        'class' => [
            'id' => $newId,
            'title' => $title,
            'meeting_uri' => $space['meetingUri'],
            'space_name' => $space['spaceName'],
            'status' => 'LIVE',
            'created_at' => $createdAt,
            'ended_at' => null,
        ],
    ]);
}

if ($action === 'end' && $method === 'POST' && $id !== '') {
    $pdo = lc_db($cfg, $env);
    $check = $pdo->prepare('SELECT id FROM live_classes WHERE id = ? LIMIT 1');
    $check->execute([$id]);
    if (!$check->fetch()) {
        lc_respond(404, ['ok' => false, 'error' => 'Live class not found.']);
    }
    $endedAt = lc_now();
    $upd = $pdo->prepare("UPDATE live_classes SET status = 'ENDED', ended_at = ? WHERE id = ?");
    $upd->execute([$endedAt, $id]);
    lc_respond(200, ['ok' => true, 'id' => $id, 'status' => 'ENDED', 'ended_at' => $endedAt]);
}

if ($action === 'join' && $method === 'POST' && $id !== '') {
    $pdo = lc_db($cfg, $env);
    $check = $pdo->prepare('SELECT id FROM live_classes WHERE id = ? LIMIT 1');
    $check->execute([$id]);
    if (!$check->fetch()) {
        lc_respond(404, ['ok' => false, 'error' => 'Live class not found.']);
    }
    $ins = $pdo->prepare('INSERT INTO live_class_joins (class_id, user_id, user_email, joined_at) VALUES (?, NULL, NULL, ?)');
    $ins->execute([$id, lc_now()]);
    lc_respond(200, ['ok' => true]);
}

lc_respond(404, ['ok' => false, 'error' => 'Unknown live-class endpoint.']);
