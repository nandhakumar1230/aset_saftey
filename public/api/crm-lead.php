<?php
declare(strict_types=1);

/**
 * ASET College - CRM Lead Capture Helper & Standalone Endpoint (/api/crm/lead)
 * Forwards website form submissions to the ASET CRM capture API without
 * disturbing existing database, SMTP, or Google Sheets flows.
 */

const DEFAULT_CRM_CAPTURE_URL = 'https://api.asetsafety.ac.in/api/capture/leads/b982b19723c02d73c493921eb37afddbd4110794';

function crm_map_course(?string $raw): string
{
    $c = strtolower(trim((string)$raw));
    if ($c === '') return 'Others';

    if ((str_contains($c, 'post graduate') || str_contains($c, 'pg diploma') || str_contains($c, 'pgd')) && str_contains($c, 'safety')) {
        return 'Post Graduate Diploma in Fire & Industrial Safety Diploma Course in Fire & Industrial Safety';
    }
    if (str_contains($c, 'diploma') && str_contains($c, 'safety')) return 'Diploma in Fire & Industrial Safety';
    if ((str_contains($c, 'b.sc') || str_contains($c, 'bsc')) && str_contains($c, 'safety')) return 'B.SC - Fire & Industrial Safety Management';
    if ((str_contains($c, 'm.sc') || str_contains($c, 'msc')) && str_contains($c, 'safety')) return 'M.SC - Industrial Safety & Hygiene';
    if (str_contains($c, 'mba') && str_contains($c, 'safety')) return 'MBA - Environment & Industrial Safety';

    if (str_contains($c, 'bba') && (str_contains($c, 'shipping') || str_contains($c, 'logistics'))) return 'BBA - Shipping & Logistics';
    if (str_contains($c, 'mba') && (str_contains($c, 'shipping') || str_contains($c, 'logistics'))) return 'MBA - Shipping & Logistics';

    if (str_contains($c, 'bba') && (str_contains($c, 'airline') || str_contains($c, 'airport'))) return 'BBA - Airline & Airport Management';
    if (str_contains($c, 'mba') && (str_contains($c, 'airline') || str_contains($c, 'airport'))) return 'MBA - Airline & Airport Management';

    if ((str_contains($c, 'b.sc') || str_contains($c, 'bsc')) && str_contains($c, 'aviation')) return 'B.SC - Aviation';
    if (str_contains($c, 'pilot') || str_contains($c, 'cpl') || str_contains($c, 'dgca')) return 'Pilot Training';

    if (str_contains($c, 'b.com') || str_contains($c, 'bcom') || str_contains($c, 'acca') || str_contains($c, 'cma') || str_contains($c, 'trinity') || str_contains($c, 'vertex') || str_contains($c, 'catalyst') || str_contains($c, 'commerce')) {
        return 'B.Com + CA / CMA / CS / ACCA';
    }
    if (str_contains($c, 'business analytics')) return 'MBA - Business Analytics';
    if (str_contains($c, 'hotel') || str_contains($c, 'catering') || str_contains($c, 'hospitality')) return 'Hotel management';

    return 'Others';
}

function crm_clean_phone(?string $raw): ?string
{
    $digits = preg_replace('/\D+/', '', (string)$raw);
    if (strlen($digits) >= 10) {
        return substr($digits, -10);
    }
    return null;
}

function crm_forward_lead(array $input, array $cfg = [], array $env = []): array
{
    $endpoint = trim((string)($cfg['crm_capture_url'] ?? (getenv('CRM_CAPTURE_URL') ?: ($env['CRM_CAPTURE_URL'] ?? DEFAULT_CRM_CAPTURE_URL))));
    if ($endpoint === '') $endpoint = DEFAULT_CRM_CAPTURE_URL;

    $name = trim((string)($input['name'] ?? ''));
    $phone = crm_clean_phone((string)($input['phone'] ?? ($input['mobile'] ?? ($input['contact'] ?? ''))));
    $email = trim((string)($input['email'] ?? ''));

    if ($name === '' || ($phone === null && $email === '')) {
        return ['ok' => false, 'status' => 422];
    }

    $rawCourse = trim((string)($input['course'] ?? ''));
    $mappedCourse = crm_map_course($rawCourse);

    $body = [
        'name' => $name,
        'course' => $mappedCourse,
    ];
    if ($phone !== null) $body['phone'] = $phone;
    if ($email !== '') $body['email'] = $email;

    foreach (['city', 'message', 'utm_source', 'utm_medium', 'utm_campaign'] as $opt) {
        $v = trim((string)($input[$opt] ?? ''));
        if ($v !== '') $body[$opt] = $v;
    }

    if ($rawCourse !== '' && $mappedCourse === 'Others' && $rawCourse !== 'Others') {
        $body['original_course'] = $rawCourse;
    }
    foreach ($input as $k => $v) {
        if (isset($body[$k]) || $k === 'mobile' || $k === 'contact') continue;
        if ($v === null || $v === '' || $v === []) continue;
        $body[$k] = $v;
    }

    if (!function_exists('curl_init')) {
        return ['ok' => false, 'status' => 0];
    }

    try {
        $ch = curl_init($endpoint);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_POSTFIELDS => json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT => 5,
        ]);
        curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return ['ok' => ($code >= 200 && $code < 300), 'status' => $code];
    } catch (Throwable) {
        return ['ok' => false, 'status' => 0];
    }
}

// Run as standalone HTTP endpoint only when accessed directly (not included by contact.php)
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
        http_response_code(405);
        echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
        exit;
    }

    $raw = file_get_contents('php://input');
    $payload = $raw ? json_decode($raw, true) : $_POST;
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid payload']);
        exit;
    }

    $cfg = [];
    foreach ([__DIR__ . '/db-config.php', __DIR__ . '/../db-config.php'] as $cf) {
        if (file_exists($cf)) {
            $loaded = include $cf;
            if (is_array($loaded)) { $cfg = $loaded; break; }
        }
    }

    $res = crm_forward_lead($payload, $cfg);
    if ($res['status'] === 422) {
        http_response_code(422);
        echo json_encode(['ok' => false, 'error' => 'Name and phone or email are required.']);
        exit;
    }

    http_response_code($res['ok'] ? 200 : 502);
    echo json_encode(['ok' => $res['ok'], 'crmStatus' => $res['status']]);
}
