<?php
declare(strict_types=1);

// =============================================================================
// ASET College - Form Submission & Lead Capture API Endpoint
// Handles: /api/forms/apply, /api/forms/counselling, /api/forms/registration,
//          /api/forms/alumni, /api/forms/contact, /api/enquiry
// Features: MySQL PDO persistence, SMTP socket mailing, strict error handling
// =============================================================================

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, bool $success, string $message, string $form = '', array $extra = []): never
{
    http_response_code($status);
    $accept = strtolower($_SERVER['HTTP_ACCEPT'] ?? '');
    if (!str_contains($accept, 'application/json') && !str_contains($accept, '*/*')) {
        $referer = $_SERVER['HTTP_REFERER'] ?? '/';
        $refererHost = parse_url($referer, PHP_URL_HOST);
        $requestHost = preg_replace('/:\\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
        $path = $refererHost && strcasecmp((string)$refererHost, (string)$requestHost) === 0
            ? (parse_url($referer, PHP_URL_PATH) ?: '/')
            : '/';
        $hash = $success ? ($form . '-sent') : ($form . '-failed');
        header('Location: ' . $path . '#' . rawurlencode($hash), true, 303);
        exit;
    }

    $response = array_merge([
        'ok' => $success,
        'success' => $success,
        'message' => $message,
    ], $extra);

    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

// -----------------------------------------------------------------------------
// 1. Request Method & Size Checks (PHP 8.3 & cPanel upload safety)
// -----------------------------------------------------------------------------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Please submit this form using POST.');
}

$contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
$contentType = strtolower($_SERVER['CONTENT_TYPE'] ?? '');

// In PHP, when post_max_size is exceeded, $_POST and $_FILES are emptied silently!
if ($contentLength > 0 && empty($_POST) && empty($_FILES) && !str_contains($contentType, 'application/json')) {
    $postMaxSize = ini_get('post_max_size') ?: 'unknown';
    error_log("[contact.php] Payload exceeded server post_max_size ({$contentLength} bytes > {$postMaxSize})");
    respond(413, false, "The submission exceeds the server post_max_size limit ({$postMaxSize}). Please reduce file sizes and try again.");
}

if ($contentLength > 12_000_000) {
    respond(413, false, 'The submission exceeds the 12MB limit. Please reduce file size and try again.');
}

$isJson = str_contains($contentType, 'application/json');
if ($isJson) {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        $raw = file_get_contents('php://stdin');
    }
    $payload = json_decode((string)$raw, true);
    if (!is_array($payload)) {
        respond(400, false, 'The JSON submission could not be decoded. Please verify the request payload.');
    }
} else {
    $payload = $_POST;
    foreach ($_FILES as $field => $upload) {
        if (!is_array($upload)) continue;
        $err = $upload['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) {
            $maxUpload = ini_get('upload_max_filesize') ?: 'unknown';
            respond(413, false, "File for '{$field}' exceeds the server upload_max_filesize limit ({$maxUpload}).");
        }
        if ($err === UPLOAD_ERR_PARTIAL) {
            respond(400, false, "File upload for '{$field}' was interrupted. Please try again.");
        }
        if ($err === UPLOAD_ERR_OK && is_uploaded_file($upload['tmp_name'])) {
            $bytes = file_get_contents($upload['tmp_name']);
            if ($bytes !== false) {
                $payload[$field] = [
                    'name' => basename((string)($upload['name'] ?? 'upload')),
                    'data' => base64_encode($bytes),
                    'tmp_path' => $upload['tmp_name'],
                ];
            }
        }
    }
}

// -----------------------------------------------------------------------------
// 2. Form Routing & Field Definitions
// -----------------------------------------------------------------------------
$allowedFields = [
    'counselling' => ['name', 'mobile', 'course', 'campus'],
    'apply' => ['academicYear', 'date', 'applicantName', 'fatherName', 'motherName', 'dob', 'sex', 'email', 'mobile', 'altMobile', 'whatsapp', 'guardianMobile', 'fatherOccupation', 'languages', 'religion', 'photo', 'passportNumber', 'aadhaar', 'address', 'sslcDetail', 'sslcSchool', 'sslcYear', 'sslcMark', 'hscDetail', 'hscSchool', 'hscYear', 'hscMark', 'ugDetail', 'ugSchool', 'ugYear', 'ugMark', 'pgDetail', 'pgSchool', 'pgYear', 'pgMark', 'course'],
    'registration' => ['fullName', 'dob', 'nationality', 'gender', 'maritalStatus', 'religion', 'mobile', 'telephone', 'email', 'confirmEmail', 'resume', 'address', 'city', 'postalCode', 'state', 'country', 'school', 'schoolCity', 'schoolCountry', 'highestQualification', 'year', 'programmeLevel', 'discipline', 'preferredCourse'],
    'alumni' => ['name', 'email', 'mobile', 'fatherName', 'batch', 'registrationNumber', 'yearOfPassing'],
    'contact' => ['name', 'mobile', 'email', 'course', 'campus', 'message'],
    'brochure' => ['name', 'contact', 'city', 'mobile', 'campus', 'course'],
];

$form = is_string($payload['form'] ?? null) && $payload['form'] !== ''
    ? trim($payload['form'])
    : (is_string($_GET['form'] ?? null) ? trim($_GET['form']) : '');

// If called via URL rewrite /api/forms/apply
if ($form === '' && isset($_SERVER['REQUEST_URI'])) {
    if (preg_match('#/api/forms/([a-zA-Z0-9_-]+)#', $_SERVER['REQUEST_URI'], $m)) {
        $form = $m[1];
    }
}

if (!isset($allowedFields[$form])) {
    respond(400, false, "Form '{$form}' is not recognized. Please refresh the page and try again.");
}

// Honeypot check
if (!empty($payload['aset_hp'])) {
    respond(200, true, 'Thank you. Your message has been received.', $form);
}

// Extract and sanitize field values
$values = [];
foreach ($allowedFields[$form] as $field) {
    $value = $payload[$field] ?? '';
    if (is_array($value) && !isset($value['data'])) {
        $values[$field] = array_values(array_filter(array_map(static fn($item) => is_scalar($item) ? trim((string)$item) : '', $value), static fn($item) => $item !== ''));
    } elseif (is_scalar($value)) {
        $values[$field] = trim((string)$value);
    } else {
        $values[$field] = $value;
    }
}

// Validate required fields
$requiredByForm = [
    'counselling' => ['name', 'mobile', 'course', 'campus'],
    'apply' => ['applicantName', 'fatherName', 'dob', 'sex', 'mobile', 'address', 'course'],
    'registration' => ['fullName', 'dob', 'nationality', 'gender', 'maritalStatus', 'religion', 'mobile', 'telephone', 'email', 'confirmEmail', 'resume', 'address', 'city', 'postalCode', 'state', 'country', 'school', 'schoolCity', 'schoolCountry', 'highestQualification', 'year', 'programmeLevel', 'discipline', 'preferredCourse'],
    'alumni' => ['name', 'mobile', 'fatherName', 'batch', 'registrationNumber', 'yearOfPassing'],
    'contact' => ['name', 'mobile', 'campus', 'message'],
    'brochure' => ['name'],
];

if ($form === 'brochure') {
    if (empty($values['mobile']) && !empty($values['contact'])) {
        $values['mobile'] = $values['contact'];
    }
    if (empty($values['campus']) && !empty($values['city'])) {
        $values['campus'] = $values['city'];
    }
    if (empty($values['course'])) {
        $values['course'] = 'Brochure Download';
    }
}

foreach ($requiredByForm[$form] as $field) {
    $value = $values[$field] ?? '';
    if ($value === '' || $value === []) {
        respond(422, false, "Please complete required field '{$field}' and try again.", $form);
    }
}

$phone = preg_replace('/\\D+/', '', (string)($values['mobile'] ?? ''));
if ($phone !== '' && strlen($phone) < 10) {
    respond(422, false, 'Please enter a valid 10-digit mobile number.', $form);
}
if (!empty($values['email']) && !filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
    respond(422, false, 'Please enter a valid email address.', $form);
}
if ($form === 'registration' && strcasecmp((string)$values['email'], (string)$values['confirmEmail']) !== 0) {
    respond(422, false, 'The email addresses do not match.', $form);
}

// Handle attachments
$attachments = [];
$fileLimits = ['photo' => 2 * 1024 * 1024, 'resume' => 4 * 1024 * 1024];
foreach ($fileLimits as $field => $limit) {
    $file = $values[$field] ?? '';
    if ($file === '') continue;
    if (!is_array($file) || !is_string($file['data'] ?? null) || !is_string($file['name'] ?? null)) {
        respond(422, false, "The selected file for {$field} could not be read. Please choose it again.", $form);
    }
    $bytes = base64_decode($file['data'], true);
    if ($bytes === false || strlen($bytes) > $limit) {
        respond(422, false, "The file for {$field} exceeds the size limit (" . round($limit / 1048576) . "MB).", $form);
    }
    $name = basename(str_replace('\\', '/', $file['name']));
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->buffer($bytes) ?: 'application/octet-stream';
    $allowedMimes = $field === 'photo'
        ? ['image/jpeg', 'image/png', 'image/webp']
        : ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/webp'];
    if (!in_array($mime, $allowedMimes, true)) {
        respond(422, false, "The file type ({$mime}) for {$field} is not supported.", $form);
    }
    $attachments[] = ['name' => $name, 'mime' => $mime, 'bytes' => $bytes];
}

// -----------------------------------------------------------------------------
// 3. Environment & Database Configuration
// -----------------------------------------------------------------------------
function loadEnvFile(): array {
    $env = [];
    $searchPaths = [
        __DIR__ . '/db-config.php',
        __DIR__ . '/.env',
        __DIR__ . '/../.env',
        __DIR__ . '/../../.env',
        dirname(__DIR__, 2) . '/.env',
        dirname(__DIR__) . '/.env',
    ];
    foreach ($searchPaths as $p) {
        if (str_ends_with($p, '.env') && file_exists($p) && is_readable($p)) {
            $lines = file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            if ($lines !== false) {
                foreach ($lines as $line) {
                    $line = trim($line);
                    if ($line === '' || str_starts_with($line, '#')) continue;
                    if (str_contains($line, '=')) {
                        [$k, $v] = explode('=', $line, 2);
                        $k = trim($k);
                        $v = trim($v, " \t\n\r\0\x0B\"'");
                        $env[$k] = $v;
                    }
                }
            }
            break;
        }
    }
    return $env;
}

function loadAppConfig(): array {
    $configFiles = [
        __DIR__ . '/db-config.php',
        __DIR__ . '/../db-config.php',
    ];
    foreach ($configFiles as $cf) {
        if (file_exists($cf)) {
            $res = include $cf;
            if (is_array($res)) {
                return $res;
            }
        }
    }
    return [];
}

function getDbConnection(array $cfg, array $env, ?string &$errorOut = null): ?PDO {
    $host = $cfg['host'] ?? (getenv('DB_HOST') ?: ($env['DB_HOST'] ?? 'localhost'));
    $port = (int)($cfg['port'] ?? (getenv('DB_PORT') ?: ($env['DB_PORT'] ?? 3306)));
    $user = $cfg['user'] ?? (getenv('DB_USER') ?: ($env['DB_USER'] ?? 'root'));
    $pass = $cfg['password'] ?? (getenv('DB_PASSWORD') !== false ? (string)getenv('DB_PASSWORD') : ($env['DB_PASSWORD'] ?? ''));
    $dbName = $cfg['database'] ?? (getenv('DB_NAME') ?: ($env['DB_NAME'] ?? ''));

    // Candidate database names to try (configured name first, then common variations)
    $candidates = array_values(array_unique(array_filter([
        $dbName,
        'aset-safety',
        'asetsafety',
        'aset_safety',
        'aset_college'
    ])));

    if (empty($candidates)) {
        $errorOut = "Database name is not configured in api/db-config.php or .env";
        error_log("[contact.php DB] " . $errorOut);
        return null;
    }

    // On cPanel/Linux, try both 'localhost' (UNIX socket) and '127.0.0.1' (TCP loopback)
    $hostsToTry = array_values(array_unique([$host, $host === 'localhost' ? '127.0.0.1' : 'localhost']));
    $errors = [];

    foreach ($hostsToTry as $currentHost) {
        foreach ($candidates as $name) {
            try {
                $dsn = "mysql:host={$currentHost};port={$port};dbname={$name};charset=utf8mb4";
                $pdo = new PDO($dsn, $user, $pass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_TIMEOUT => 4,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
                ]);
                return $pdo;
            } catch (\PDOException $e) {
                $errors[] = "[Host: {$currentHost}, DB: {$name}, User: {$user}]: " . $e->getMessage();
            }
        }
    }

    $errorOut = implode(' | ', $errors);
    error_log("[contact.php DB] All connection attempts failed: " . $errorOut);
    return null;
}

function resolveDepartment(?string $course): ?string {
    if (!$course) return null;
    $c = strtolower($course);
    if (str_contains($c, 'fire') || str_contains($c, 'safety') || str_contains($c, 'hygiene')) return 'fire-safety';
    if (str_contains($c, 'aviation') || str_contains($c, 'pilot') || str_contains($c, 'airline') || str_contains($c, 'airport') || str_contains($c, 'dgca')) return 'aviation';
    if (str_contains($c, 'logistics') || str_contains($c, 'shipping') || str_contains($c, 'supply chain')) return 'logistics';
    if (str_contains($c, 'hotel') || str_contains($c, 'catering') || str_contains($c, 'hospitality')) return 'hotel-management';
    if (str_contains($c, 'commerce') || str_contains($c, 'b.com') || str_contains($c, 'bcom')) return 'commerce';
    if (str_contains($c, 'management') || str_contains($c, 'mba') || str_contains($c, 'bba')) return 'management';
    return null;
}

// -----------------------------------------------------------------------------
// 4. Database Persistence (MySQL STRICT_TRANS_TABLES Safe)
// -----------------------------------------------------------------------------
$env = loadEnvFile();
$cfg = loadAppConfig();

// Enforce Google reCAPTCHA verification across all public forms when a secret key is configured.
if (in_array($form, ['counselling', 'brochure', 'apply', 'registration', 'alumni', 'contact'], true)) {
    $recaptchaConfig = is_array($cfg['recaptcha'] ?? null) ? $cfg['recaptcha'] : [];
    $secretCandidates = [
        $recaptchaConfig['secret_key'] ?? null,
        $recaptchaConfig['secretKey'] ?? null,
        $cfg['RECAPTCHA_SECRET_KEY'] ?? null,
        $cfg['recaptcha_secret_key'] ?? null,
        getenv('RECAPTCHA_SECRET_KEY'),
        $env['RECAPTCHA_SECRET_KEY'] ?? null,
    ];
    $recaptchaSecret = '';
    foreach ($secretCandidates as $candidate) {
        if (is_string($candidate) && trim($candidate) !== '') {
            $recaptchaSecret = trim($candidate);
            break;
        }
    }
    $recaptchaToken = is_string($payload['recaptchaToken'] ?? null)
        ? trim(substr($payload['recaptchaToken'], 0, 4096))
        : '';

    if ($recaptchaToken === '') {
        respond(422, false, 'Please complete the reCAPTCHA check.', $form);
    }
    if ($recaptchaSecret === '') {
        error_log('[contact.php] RECAPTCHA_SECRET_KEY is not configured');
        respond(503, false, 'Verification is temporarily unavailable. Please try again later.', $form);
    }

    $verifyContext = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => http_build_query([
                'secret' => $recaptchaSecret,
                'response' => $recaptchaToken,
            ]),
            'timeout' => 8,
            'ignore_errors' => true,
        ],
    ]);
    $verifyBody = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $verifyContext);
    $verification = is_string($verifyBody) ? json_decode($verifyBody, true) : null;
    if (!is_array($verification) || ($verification['success'] ?? false) !== true) {
        if ($verifyBody === false) {
            error_log('[contact.php] reCAPTCHA verification request failed');
            respond(503, false, 'Verification is temporarily unavailable. Please try again later.', $form);
        }
        respond(422, false, 'The reCAPTCHA check failed. Please try again.', $form);
    }
}

$dbConnectError = null;
$pdo = getDbConnection($cfg, $env, $dbConnectError);

$dbSaved = false;
$dbError = null;
$leadId = null;

if ($pdo) {
    try {
        $leadId = sprintf(
            '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
            mt_rand(0, 0xffff), mt_rand(0, 0xffff),
            mt_rand(0, 0xffff),
            mt_rand(0, 0x0fff) | 0x4000,
            mt_rand(0, 0x3fff) | 0x8000,
            mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
        );

        $name = $values['applicantName'] ?? $values['fullName'] ?? $values['name'] ?? null;
        $email = !empty($values['email']) ? strtolower(trim((string)$values['email'])) : null;
        $phone = !empty($values['mobile']) ? trim((string)$values['mobile']) : null;
        $course = $values['course'] ?? $values['preferredCourse'] ?? null;
        $department = resolveDepartment($course);
        $campus = $values['campus'] ?? null;
        $message = $values['message'] ?? null;
        $page = is_string($payload['page'] ?? null) ? substr(trim($payload['page']), 0, 500) : '/admission/apply';

        // Prepare file metadata
        $filesMeta = [];
        foreach ($attachments as $att) {
            $filesMeta[] = [
                'name' => $att['name'],
                'type' => $att['mime'],
                'size' => strlen($att['bytes'] ?? ''),
            ];
        }

        // MySQL STRICT mode requires valid JSON strings for JSON columns
        $dataJson = json_encode($values, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($dataJson === false || $dataJson === '') $dataJson = '{}';

        $filesJson = json_encode($filesMeta, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($filesJson === false || $filesJson === '') $filesJson = '[]';

        $stmt = $pdo->prepare("
            INSERT INTO leads (
                id, form, name, email, phone, course, department, campus, message, data, files, status, page, created_at, updated_at
            ) VALUES (
                :id, :form, :name, :email, :phone, :course, :department, :campus, :message, :data, :files, 'new', :page, NOW(3), NOW(3)
            )
        ");

        $stmt->execute([
            ':id' => $leadId,
            ':form' => substr($form, 0, 50),
            ':name' => $name ? substr((string)$name, 0, 255) : null,
            ':email' => $email ? substr((string)$email, 0, 255) : null,
            ':phone' => $phone ? substr((string)$phone, 0, 50) : null,
            ':course' => $course ? substr((string)$course, 0, 255) : null,
            ':department' => $department ? substr((string)$department, 0, 100) : null,
            ':campus' => $campus ? substr((string)$campus, 0, 100) : null,
            ':message' => $message ? (string)$message : null,
            ':data' => $dataJson,
            ':files' => $filesJson,
            ':page' => $page,
        ]);

        $dbSaved = true;
    } catch (\PDOException $e) {
        $dbError = "MySQL Insert Error: " . $e->getMessage() . " (Code: " . $e->getCode() . ")";
        error_log("[contact.php DB] " . $dbError);
    } catch (\Throwable $e) {
        $dbError = "Unexpected DB Error: " . $e->getMessage();
        error_log("[contact.php DB] " . $dbError);
    }
} else {
    $dbError = "Database Connection Failed: " . ($dbConnectError ?: "No valid credentials found. Please configure api/db-config.php with cPanel MySQL user/pass.");
    error_log("[contact.php DB] " . $dbError);
}

// -----------------------------------------------------------------------------
// 5. Authenticated Socket SMTP Delivery
// -----------------------------------------------------------------------------
function sendSmtpSocketMail(
    string $host,
    int $port,
    bool $secure,
    string $user,
    string $pass,
    string $fromEmail,
    string $fromName,
    string $toEmail,
    string $subject,
    string $body,
    string $extraHeaders = '',
    ?string &$errorOut = null
): bool {
    $timeout = 10;
    $errno = 0;
    $errstr = '';

    // Create stream context that allows cPanel / self-signed / mismatched hostname certs
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => false,
            'verify_peer_name' => false,
            'allow_self_signed' => true,
        ],
    ]);

    // On cPanel, connecting to public domain from inside can be blocked by NAT loopback.
    // Try the configured host first, then localhost fallback.
    $hostsToTry = array_values(array_unique([$host, 'localhost', '127.0.0.1']));

    $socket = null;
    $connectedHost = $host;
    $connectErrors = [];

    foreach ($hostsToTry as $currentHost) {
        $protocol = ($port === 465 || $secure) ? 'ssl://' : 'tcp://';
        $socketAddress = "{$protocol}{$currentHost}:{$port}";
        $socket = @stream_socket_client(
            $socketAddress,
            $errno,
            $errstr,
            $timeout,
            STREAM_CLIENT_CONNECT,
            $context
        );
        if ($socket) {
            $connectedHost = $currentHost;
            break;
        }
        $connectErrors[] = "{$socketAddress} ({$errstr})";
    }

    if (!$socket) {
        $errorOut = "Failed to connect to SMTP server on " . implode(' or ', $connectErrors);
        error_log("[contact.php SMTP] " . $errorOut);
        return false;
    }

    stream_set_timeout($socket, $timeout);

    $readResponse = static function ($sock) {
        $response = '';
        while ($line = fgets($sock, 515)) {
            $response .= $line;
            if (isset($line[3]) && $line[3] === ' ') break;
        }
        $code = (int)substr($response, 0, 3);
        return [$code, $response];
    };

    $sendCommand = static function ($sock, $cmd, $expectedCode = 250) use ($readResponse) {
        fwrite($sock, $cmd . "\r\n");
        [$code, $resp] = $readResponse($sock);
        return $code === $expectedCode;
    };

    [$code, $resp] = $readResponse($socket);
    if ($code !== 220) {
        fclose($socket);
        $errorOut = "SMTP greeting rejected by {$connectedHost}: {$resp}";
        error_log("[contact.php SMTP] " . $errorOut);
        return false;
    }

    $clientName = !empty($_SERVER['SERVER_NAME']) ? $_SERVER['SERVER_NAME'] : 'localhost';

    fwrite($socket, "EHLO {$clientName}\r\n");
    [$code, $resp] = $readResponse($socket);
    if ($code !== 250) {
        fwrite($socket, "HELO {$clientName}\r\n");
        [$code, $resp] = $readResponse($socket);
        if ($code !== 250) {
            fclose($socket);
            $errorOut = "SMTP HELO rejected by {$connectedHost}: {$resp}";
            error_log("[contact.php SMTP] " . $errorOut);
            return false;
        }
    }

    // STARTTLS negotiation if advertised and not SSL
    if ($port !== 465 && stripos($resp, 'STARTTLS') !== false) {
        fwrite($socket, "STARTTLS\r\n");
        [$code, $resp] = $readResponse($socket);
        if ($code === 220) {
            $crypto = @stream_socket_enable_crypto(
                $socket,
                true,
                STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT
            );
            if ($crypto) {
                fwrite($socket, "EHLO {$clientName}\r\n");
                [$code, $resp] = $readResponse($socket);
            } else {
                fclose($socket);
                $errorOut = "STARTTLS encryption failed with {$connectedHost}";
                error_log("[contact.php SMTP] " . $errorOut);
                return false;
            }
        }
    }

    // AUTH LOGIN if credentials provided
    if ($user !== '' && $pass !== '') {
        fwrite($socket, "AUTH LOGIN\r\n");
        [$code, $resp] = $readResponse($socket);
        if ($code !== 334) {
            fclose($socket);
            $errorOut = "SMTP server {$connectedHost} does not accept AUTH LOGIN: {$resp}";
            error_log("[contact.php SMTP] " . $errorOut);
            return false;
        }

        fwrite($socket, base64_encode($user) . "\r\n");
        [$code, $resp] = $readResponse($socket);
        if ($code !== 334) {
            fclose($socket);
            $errorOut = "SMTP Username rejected for {$user}: {$resp}";
            error_log("[contact.php SMTP] " . $errorOut);
            return false;
        }

        fwrite($socket, base64_encode($pass) . "\r\n");
        [$code, $resp] = $readResponse($socket);
        if ($code !== 235) {
            fclose($socket);
            $errorOut = "SMTP Authentication failed (invalid password for {$user}): {$resp}";
            error_log("[contact.php SMTP] " . $errorOut);
            return false;
        }
    }

    if (!$sendCommand($socket, "MAIL FROM:<{$fromEmail}>", 250)) {
        fclose($socket);
        $errorOut = "SMTP MAIL FROM rejected for {$fromEmail}";
        error_log("[contact.php SMTP] " . $errorOut);
        return false;
    }

    $recipients = array_filter(array_map('trim', explode(',', $toEmail)));
    foreach ($recipients as $rcpt) {
        if (!$sendCommand($socket, "RCPT TO:<{$rcpt}>", 250)) {
            fclose($socket);
            $errorOut = "SMTP RCPT TO rejected for {$rcpt}";
            error_log("[contact.php SMTP] " . $errorOut);
            return false;
        }
    }

    if (!$sendCommand($socket, "DATA", 354)) {
        fclose($socket);
        $errorOut = "SMTP DATA command rejected";
        error_log("[contact.php SMTP] " . $errorOut);
        return false;
    }

    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers = "From: =?UTF-8?B?" . base64_encode($fromName) . "?= <{$fromEmail}>\r\n" .
               "To: {$toEmail}\r\n" .
               "Subject: {$encodedSubject}\r\n" .
               "Date: " . date('r') . "\r\n" .
               $extraHeaders;
    $headers = trim($headers, "\r\n") . "\r\n\r\n";

    $safeBody = preg_replace('/^\./m', '..', $body);
    fwrite($socket, $headers . $safeBody . "\r\n.\r\n");
    [$code, $resp] = $readResponse($socket);

    fwrite($socket, "QUIT\r\n");
    fclose($socket);

    if ($code !== 250) {
        $errorOut = "SMTP Message rejected: {$resp}";
        error_log("[contact.php SMTP] " . $errorOut);
        return false;
    }

    return true;
}

// -----------------------------------------------------------------------------
// 5. Styled HTML & Plain-Text Email Notification Generator
// -----------------------------------------------------------------------------
function escHtml(mixed $s): string {
    return htmlspecialchars((string)($s ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function buildStyledEmail(
    string $form,
    string $leadId,
    string $page,
    array $values,
    array $attachments,
    array $cfg,
    array $env
): array {
    $displayNames = [
        'counselling'  => 'Counselling Enquiry',
        'apply'        => 'Admission Application Form',
        'registration' => 'Student Registration Form',
        'alumni'       => 'Alumni Registration',
        'contact'      => 'Contact Enquiry',
    ];
    $formTitle = $displayNames[$form] ?? ucfirst($form) . ' Submission';

    $applicantName = trim((string)($values['applicantName'] ?? $values['fullName'] ?? $values['name'] ?? 'Website Applicant'));
    $phone = trim((string)($values['mobile'] ?? ''));
    $email = trim((string)($values['email'] ?? ''));
    $course = trim((string)($values['course'] ?? $values['preferredCourse'] ?? ''));
    $campus = trim((string)($values['campus'] ?? ''));
    $academicYear = trim((string)($values['academicYear'] ?? ''));
    $submittedAt = date('d M Y, h:i:s A T');

    $adminUrl = rtrim((string)($cfg['admin_url'] ?? getenv('ADMIN_URL') ?: ($env['ADMIN_URL'] ?? 'https://admin.asetsafety.ac.in')), '/');
    $leadAdminLink = $leadId !== '' ? "{$adminUrl}/leads/{$leadId}" : '';

    $subject = "ASET Admissions: {$formTitle} - {$applicantName}" . ($course !== '' ? " ({$course})" : '');

    // Field label mappings
    $labels = [
        'applicantName'         => 'Applicant Name',
        'fullName'              => 'Full Name',
        'name'                  => 'Name',
        'fatherName'            => "Father's Name",
        'motherName'            => "Mother's Name",
        'fatherOccupation'      => "Father's Occupation",
        'dob'                   => 'Date of Birth',
        'sex'                   => 'Gender',
        'gender'                => 'Gender',
        'nationality'           => 'Nationality',
        'maritalStatus'         => 'Marital Status',
        'religion'              => 'Religion',
        'languages'             => 'Languages Known',
        'aadhaar'               => 'Aadhaar Number',
        'passportNumber'        => 'Passport Number',
        'mobile'                => 'Mobile Number',
        'altMobile'             => 'Alternate Mobile',
        'whatsapp'              => 'WhatsApp Number',
        'guardianMobile'        => "Guardian's Mobile",
        'email'                 => 'Email Address',
        'confirmEmail'          => 'Confirmed Email',
        'address'               => 'Address',
        'city'                  => 'City',
        'postalCode'            => 'Postal Code / PIN',
        'state'                 => 'State',
        'country'               => 'Country',
        'course'                => 'Applied Course',
        'preferredCourse'       => 'Preferred Course',
        'campus'                => 'Campus Preference',
        'academicYear'          => 'Academic Year',
        'date'                  => 'Application Date',
        'highestQualification'  => 'Highest Qualification',
        'school'                => 'School / College',
        'schoolCity'            => 'School City',
        'schoolCountry'         => 'School Country',
        'year'                  => 'Passing Year',
        'programmeLevel'        => 'Programme Level',
        'discipline'            => 'Discipline',
        'batch'                 => 'Batch',
        'registrationNumber'    => 'Registration No',
        'yearOfPassing'         => 'Year of Passing',
        'message'               => 'Message / Query',
    ];

    // Build Education table rows for apply form
    $eduRows = [];
    $eduLevels = [
        'SSLC' => ['detail' => 'sslcDetail', 'school' => 'sslcSchool', 'year' => 'sslcYear', 'mark' => 'sslcMark'],
        'HSC (+2)' => ['detail' => 'hscDetail', 'school' => 'hscSchool', 'year' => 'hscYear', 'mark' => 'hscMark'],
        'UG Degree' => ['detail' => 'ugDetail', 'school' => 'ugSchool', 'year' => 'ugYear', 'mark' => 'ugMark'],
        'PG Degree' => ['detail' => 'pgDetail', 'school' => 'pgSchool', 'year' => 'pgYear', 'mark' => 'pgMark'],
    ];
    $hasEdu = false;
    foreach ($eduLevels as $level => $f) {
        $school = trim((string)($values[$f['school']] ?? ''));
        $year   = trim((string)($values[$f['year']] ?? ''));
        $mark   = trim((string)($values[$f['mark']] ?? ''));
        if ($school !== '' || $year !== '' || $mark !== '') {
            $hasEdu = true;
            $eduRows[] = [
                'level'  => $level,
                'school' => $school !== '' ? $school : '—',
                'year'   => $year !== '' ? $year : '—',
                'mark'   => $mark !== '' ? $mark : '—',
            ];
        }
    }

    // Skip education fields from general details list
    $eduFieldKeys = [
        'sslcDetail', 'sslcSchool', 'sslcYear', 'sslcMark',
        'hscDetail', 'hscSchool', 'hscYear', 'hscMark',
        'ugDetail', 'ugSchool', 'ugYear', 'ugMark',
        'pgDetail', 'pgSchool', 'pgYear', 'pgMark',
        'photo', 'resume', 'aset_hp'
    ];

    // Group remaining filled fields
    $personalFields = ['dob', 'sex', 'gender', 'religion', 'nationality', 'maritalStatus', 'languages', 'aadhaar', 'passportNumber'];
    $familyFields   = ['fatherName', 'motherName', 'fatherOccupation', 'guardianMobile'];
    $contactFields  = ['mobile', 'altMobile', 'whatsapp', 'email', 'address', 'city', 'state', 'postalCode', 'country'];
    $academicFields = ['academicYear', 'date', 'course', 'preferredCourse', 'campus', 'highestQualification', 'programmeLevel', 'discipline', 'school', 'schoolCity', 'batch', 'registrationNumber', 'yearOfPassing'];

    $renderSectionRows = static function (array $keys) use ($values, $labels): string {
        $out = '';
        foreach ($keys as $k) {
            $val = $values[$k] ?? '';
            if (is_array($val)) $val = implode(', ', array_filter($val));
            $val = trim((string)$val);
            if ($val === '') continue;

            $label = $labels[$k] ?? ucwords(preg_replace('/(?<!^)[A-Z]/', ' $0', $k));
            $out .= '<tr>' .
                    '<td style="padding: 9px 12px; color: #475569; font-size: 13px; font-weight: 600; width: 38%; vertical-align: top; border-bottom: 1px solid #f1f5f9;">' . escHtml($label) . '</td>' .
                    '<td style="padding: 9px 12px; color: #0f172a; font-size: 14px; vertical-align: top; border-bottom: 1px solid #f1f5f9;">' . nl2br(escHtml($val)) . '</td>' .
                    '</tr>';
        }
        return $out;
    };

    $personalHtml = $renderSectionRows($personalFields);
    $familyHtml   = $renderSectionRows($familyFields);
    $contactHtml  = $renderSectionRows($contactFields);
    $academicHtml = $renderSectionRows($academicFields);

    // Other un-categorized fields (e.g. message)
    $categorizedKeys = array_merge($personalFields, $familyFields, $contactFields, $academicFields, $eduFieldKeys, ['applicantName', 'fullName', 'name']);
    $otherKeys = array_diff(array_keys($values), $categorizedKeys);
    $otherHtml = $renderSectionRows($otherKeys);

    // Education Table HTML
    $eduHtml = '';
    if ($hasEdu) {
        $eduHtml .= '<div style="margin-top: 24px;">' .
                    '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">🎓 Academic Qualifications</div>' .
                    '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; font-size: 13px;">' .
                    '<thead><tr style="background: #f1f5f9; color: #475569; font-weight: 700;">' .
                    '<th style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #e2e8f0;">Level</th>' .
                    '<th style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #e2e8f0;">Institution / School</th>' .
                    '<th style="padding: 8px 12px; text-align: center; border-bottom: 1px solid #e2e8f0;">Year</th>' .
                    '<th style="padding: 8px 12px; text-align: right; border-bottom: 1px solid #e2e8f0;">Marks / %</th>' .
                    '</tr></thead><tbody>';
        foreach ($eduRows as $r) {
            $eduHtml .= '<tr>' .
                        '<td style="padding: 8px 12px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #f1f5f9;">' . escHtml($r['level']) . '</td>' .
                        '<td style="padding: 8px 12px; color: #334155; border-bottom: 1px solid #f1f5f9;">' . escHtml($r['school']) . '</td>' .
                        '<td style="padding: 8px 12px; text-align: center; color: #334155; border-bottom: 1px solid #f1f5f9;">' . escHtml($r['year']) . '</td>' .
                        '<td style="padding: 8px 12px; text-align: right; font-weight: 600; color: #0f172a; border-bottom: 1px solid #f1f5f9;">' . escHtml($r['mark']) . '</td>' .
                        '</tr>';
        }
        $eduHtml .= '</tbody></table></div>';
    }

    // Attachments HTML
    $attachHtml = '';
    if (!empty($attachments)) {
        $attachHtml .= '<div style="margin-top: 24px;">' .
                       '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">📎 Attached Documents (' . count($attachments) . ')</div>' .
                       '<div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 12px 16px;">';
        foreach ($attachments as $att) {
            $sizeKb = round(strlen($att['bytes'] ?? '') / 1024, 1);
            $attachHtml .= '<div style="font-size: 13px; color: #1e293b; padding: 4px 0;">' .
                           '📄 <strong>' . escHtml($att['name']) . '</strong> ' .
                           '<span style="color: #64748b; font-size: 12px;">(' . escHtml($att['mime']) . ' &bull; ' . $sizeKb . ' KB)</span>' .
                           '</div>';
        }
        $attachHtml .= '</div></div>';
    }

    // Action button
    $buttonHtml = '';
    if ($leadAdminLink !== '') {
        $buttonHtml = '<div style="text-align: center; margin: 32px 0 16px 0;">' .
                      '<a href="' . escHtml($leadAdminLink) . '" target="_blank" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: 700; font-size: 14px; box-shadow: 0 2px 6px rgba(37,99,235,0.3);">' .
                      'Open Application in Admin Panel &rarr;' .
                      '</a>' .
                      '</div>';
    }

    // Assemble Full HTML Email Body
    $htmlBody = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{$formTitle}</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 640px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
    <!-- HEADER -->
    <tr>
      <td style="padding: 28px 32px; background: linear-gradient(135deg, #0b1e3d 0%, #1e3a8a 100%); color: #ffffff;">
        <div style="font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #93c5fd; margin-bottom: 4px;">ASET COLLEGE OF FIRE AND SAFETY</div>
        <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #ffffff; line-height: 1.25;">{$formTitle}</h1>
        <div style="margin-top: 8px; font-size: 13px; color: #cbd5e1;">
          Submitted on <strong>{$submittedAt}</strong> &bull; Origin: <span style="color: #93c5fd;">{$page}</span>
        </div>
      </td>
    </tr>

    <!-- HIGHLIGHT SUMMARY CARD -->
    <tr>
      <td style="padding: 24px 32px 8px 32px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 5px solid #2563eb; border-radius: 8px; padding: 18px 20px;">
          <tr>
            <td>
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; font-weight: 700;">Applicant Summary</div>
              <div style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 4px;">{$applicantName}</div>
              <div style="margin-top: 6px;">
HTML;
    if ($course !== '') {
        $htmlBody .= '<span style="display: inline-block; background: #dbeafe; color: #1e40af; font-weight: 700; font-size: 12px; padding: 3px 10px; border-radius: 4px; margin-right: 6px; margin-bottom: 4px;">' . escHtml($course) . '</span>';
    }
    if ($campus !== '') {
        $htmlBody .= '<span style="display: inline-block; background: #fef3c7; color: #92400e; font-weight: 700; font-size: 12px; padding: 3px 10px; border-radius: 4px; margin-right: 6px; margin-bottom: 4px;">Campus: ' . escHtml($campus) . '</span>';
    }
    if ($academicYear !== '') {
        $htmlBody .= '<span style="display: inline-block; background: #f1f5f9; color: #475569; font-weight: 600; font-size: 12px; padding: 3px 10px; border-radius: 4px; margin-bottom: 4px;">Year: ' . escHtml($academicYear) . '</span>';
    }
    $htmlBody .= <<<HTML
              </div>
              <div style="margin-top: 12px; font-size: 13px; color: #334155; padding-top: 10px; border-top: 1px solid #e2e8f0;">
HTML;
    if ($phone !== '') {
        $htmlBody .= '📞 <strong>Phone:</strong> <a href="tel:' . escHtml($phone) . '" style="color: #2563eb; text-decoration: none; font-weight: 600; margin-right: 16px;">' . escHtml($phone) . '</a> ';
    }
    if ($email !== '') {
        $htmlBody .= '✉️ <strong>Email:</strong> <a href="mailto:' . escHtml($email) . '" style="color: #2563eb; text-decoration: none; font-weight: 600;">' . escHtml($email) . '</a>';
    }
    $htmlBody .= <<<HTML
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- FORM SECTIONS -->
    <tr>
      <td style="padding: 12px 32px 28px 32px;">
HTML;

    // Contact section
    if ($contactHtml !== '') {
        $htmlBody .= '<div style="margin-top: 20px;">' .
                     '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">📞 Contact & Address Information</div>' .
                     '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">' .
                     $contactHtml .
                     '</table></div>';
    }

    // Personal section
    if ($personalHtml !== '') {
        $htmlBody .= '<div style="margin-top: 20px;">' .
                     '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">👤 Personal Details</div>' .
                     '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">' .
                     $personalHtml .
                     '</table></div>';
    }

    // Family section
    if ($familyHtml !== '') {
        $htmlBody .= '<div style="margin-top: 20px;">' .
                     '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">👨‍👩‍👧 Family & Guardian Details</div>' .
                     '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">' .
                     $familyHtml .
                     '</table></div>';
    }

    // Academic Qualifications Table
    $htmlBody .= $eduHtml;

    // Additional / Course Fields
    if ($academicHtml !== '') {
        $htmlBody .= '<div style="margin-top: 20px;">' .
                     '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">📋 Academic / Programme Preferences</div>' .
                     '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">' .
                     $academicHtml .
                     '</table></div>';
    }

    // Other details
    if ($otherHtml !== '') {
        $htmlBody .= '<div style="margin-top: 20px;">' .
                     '<div style="font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">📝 Additional Information</div>' .
                     '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">' .
                     $otherHtml .
                     '</table></div>';
    }

    // Attachments section
    $htmlBody .= $attachHtml;

    // Action button
    $htmlBody .= $buttonHtml;

    // Footer
    $htmlBody .= <<<HTML
      </td>
    </tr>
    <tr>
      <td style="padding: 20px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b;">
        <div style="font-weight: 600; color: #334155;">ASET College of Fire and Safety &bull; Aviation &bull; Logistics &bull; Management</div>
        <div style="margin-top: 4px;">Website: <a href="https://asetsafety.ac.in" style="color: #2563eb; text-decoration: none;">asetsafety.ac.in</a> &bull; Admissions: +91 91594 99973</div>
        <div style="margin-top: 8px; font-size: 11px; color: #94a3b8;">This is an automated notification from the ASET College admission portal.</div>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;

    // Build structured clean Plain Text version
    $textLines = [
        "============================================================",
        "ASET COLLEGE - " . strtoupper($formTitle),
        "============================================================",
        "Applicant:    {$applicantName}",
        "Course:       {$course}",
        "Campus:       {$campus}",
        "Phone:        {$phone}",
        "Email:        {$email}",
        "Submitted:    {$submittedAt}",
        "Page Origin:  {$page}",
        "Lead ID:      {$leadId}",
        "",
        "------------------------------------------------------------",
        "ALL SUBMITTED DETAILS",
        "------------------------------------------------------------",
    ];

    foreach ($values as $k => $v) {
        if (in_array($k, $eduFieldKeys, true)) continue;
        if (is_array($v)) $v = implode(', ', array_filter($v));
        $v = trim((string)$v);
        if ($v === '') continue;
        $lbl = $labels[$k] ?? $k;
        $textLines[] = str_pad($lbl . ':', 24) . $v;
    }

    if ($hasEdu) {
        $textLines[] = "";
        $textLines[] = "------------------------------------------------------------";
        $textLines[] = "ACADEMIC QUALIFICATIONS";
        $textLines[] = "------------------------------------------------------------";
        foreach ($eduRows as $r) {
            $textLines[] = "• {$r['level']}: {$r['school']} | Year: {$r['year']} | Marks: {$r['mark']}";
        }
    }

    if (!empty($attachments)) {
        $textLines[] = "";
        $textLines[] = "------------------------------------------------------------";
        $textLines[] = "ATTACHMENTS";
        $textLines[] = "------------------------------------------------------------";
        foreach ($attachments as $att) {
            $sizeKb = round(strlen($att['bytes'] ?? '') / 1024, 1);
            $textLines[] = "• {$att['name']} ({$att['mime']}, {$sizeKb} KB)";
        }
    }

    if ($leadAdminLink !== '') {
        $textLines[] = "";
        $textLines[] = "Open in Admin Panel: {$leadAdminLink}";
    }

    $plainText = implode("\r\n", $textLines);

    return [
        'subject' => $subject,
        'html'    => $htmlBody,
        'text'    => $plainText,
    ];
}

$smtpCfg = is_array($cfg['smtp'] ?? null) ? $cfg['smtp'] : [];
$smtpHost = $smtpCfg['host'] ?? (getenv('SMTP_HOST') ?: ($env['SMTP_HOST'] ?? ''));
$smtpPort = (int)($smtpCfg['port'] ?? (getenv('SMTP_PORT') ?: ($env['SMTP_PORT'] ?? 587)));
$smtpSecure = ($smtpCfg['secure'] ?? false) || (getenv('SMTP_SECURE') ?: ($env['SMTP_SECURE'] ?? '')) === 'true' || $smtpPort === 465;
$smtpUser = $smtpCfg['user'] ?? (getenv('SMTP_USER') ?: ($env['SMTP_USER'] ?? ''));
$smtpPass = $smtpCfg['password'] ?? (getenv('SMTP_PASSWORD') ?: ($env['SMTP_PASSWORD'] ?? ''));
$smtpFromEmail = $smtpCfg['from_email'] ?? (getenv('SMTP_FROM_EMAIL') ?: ($env['SMTP_FROM_EMAIL'] ?? ($smtpUser ?: 'noreply@asetsafety.ac.in')));
$smtpFromName = $smtpCfg['from_name'] ?? (getenv('SMTP_FROM_NAME') ?: ($env['SMTP_FROM_NAME'] ?? 'ASET College Admissions'));

$recipient = $smtpCfg['alert_to'] ?? (getenv('LEAD_ALERT_TO') ?: ($env['LEAD_ALERT_TO'] ?? 'admissions@asetsafety.ac.in'));
$mailContent = buildStyledEmail(
    $form,
    $leadId ?: '',
    $page,
    $values,
    $attachments,
    $cfg,
    $env
);

$subject = $mailContent['subject'];
$plainText = $mailContent['text'];
$htmlBody = $mailContent['html'];

$extraHeaders = "MIME-Version: 1.0\r\n";
if (!empty($values['email']) && filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
    $extraHeaders .= 'Reply-To: ' . str_replace(["\r", "\n"], '', (string)$values['email']) . "\r\n";
}

if ($attachments) {
    $mixedBoundary = 'aset_mix_' . bin2hex(random_bytes(12));
    $altBoundary   = 'aset_alt_' . bin2hex(random_bytes(12));

    $extraHeaders .= "Content-Type: multipart/mixed; boundary=\"{$mixedBoundary}\"\r\n";

    $body = "--{$mixedBoundary}\r\n" .
            "Content-Type: multipart/alternative; boundary=\"{$altBoundary}\"\r\n\r\n" .
            "--{$altBoundary}\r\n" .
            "Content-Type: text/plain; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: 8bit\r\n\r\n" .
            $plainText . "\r\n\r\n" .
            "--{$altBoundary}\r\n" .
            "Content-Type: text/html; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: 8bit\r\n\r\n" .
            $htmlBody . "\r\n\r\n" .
            "--{$altBoundary}--\r\n";

    foreach ($attachments as $attachment) {
        $safeName = addcslashes($attachment['name'], "\\\"");
        $body .= "\r\n--{$mixedBoundary}\r\n" .
                 "Content-Type: {$attachment['mime']}; name=\"{$safeName}\"\r\n" .
                 "Content-Transfer-Encoding: base64\r\n" .
                 "Content-Disposition: attachment; filename=\"{$safeName}\"\r\n\r\n" .
                 chunk_split(base64_encode($attachment['bytes'])) . "\r\n";
    }
    $body .= "--{$mixedBoundary}--\r\n";
} else {
    $altBoundary = 'aset_alt_' . bin2hex(random_bytes(12));
    $extraHeaders .= "Content-Type: multipart/alternative; boundary=\"{$altBoundary}\"\r\n";

    $body = "--{$altBoundary}\r\n" .
            "Content-Type: text/plain; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: 8bit\r\n\r\n" .
            $plainText . "\r\n\r\n" .
            "--{$altBoundary}\r\n" .
            "Content-Type: text/html; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: 8bit\r\n\r\n" .
            $htmlBody . "\r\n\r\n" .
            "--{$altBoundary}--\r\n";
}

$mailSent = false;
$mailError = null;

// Send via authenticated socket SMTP if host configured
if ($smtpHost !== '') {
    $mailSent = sendSmtpSocketMail(
        $smtpHost,
        $smtpPort,
        $smtpSecure,
        $smtpUser,
        $smtpPass,
        $smtpFromEmail,
        $smtpFromName,
        $recipient,
        $subject,
        $body,
        $extraHeaders,
        $mailError
    );
}

// Fallback to mail() ONLY if SMTP is not configured
if (!$mailSent && $smtpHost === '' && function_exists('mail')) {
    $mailHeaders = "From: =?UTF-8?B?" . base64_encode($smtpFromName) . "?= <{$smtpFromEmail}>\r\n" . $extraHeaders;
    $mailSent = @mail($recipient, $subject, $body, $mailHeaders);
    if (!$mailSent) {
        $mailError = "Native mail() failed to enqueue message";
    }
}

// -----------------------------------------------------------------------------
// 6. Response Handling - STRICT: Database MUST Succeed!
// -----------------------------------------------------------------------------
// If database save failed, NEVER return 200 OK!
if (!$dbSaved) {
    error_log("[contact.php] Submission REJECTED due to DB failure: " . $dbError);
    respond(500, false, 'Failed to save submission to the database. Please check server error logs or database configuration.', $form, [
        'error' => $dbError,
        'diagnostics' => [
            'db_saved' => false,
            'db_error' => $dbError,
            'mail_sent' => $mailSent,
            'mail_error' => $mailError,
        ],
    ]);
}

// Forward non-blocking copy to ASET CRM (never disturbs existing DB/email flow)
$crmHelper = __DIR__ . '/crm-lead.php';
if (file_exists($crmHelper)) {
    require_once $crmHelper;
    $crmPayload = [
        'name' => $values['name'] ?? ($values['applicantName'] ?? ($values['fullName'] ?? '')),
        'phone' => $values['mobile'] ?? ($values['contact'] ?? ''),
        'email' => $values['email'] ?? '',
        'course' => $values['course'] ?? ($values['preferredCourse'] ?? ''),
        'city' => $values['city'] ?? ($values['campus'] ?? ''),
        'message' => $values['message'] ?? '',
        'utm_source' => $payload['utm_source'] ?? ($_GET['utm_source'] ?? ''),
        'utm_medium' => $payload['utm_medium'] ?? ($_GET['utm_medium'] ?? ''),
        'utm_campaign' => $payload['utm_campaign'] ?? ($_GET['utm_campaign'] ?? ''),
        'source_form' => $form,
    ];
    crm_forward_lead($crmPayload, $cfg, $env);
}

// If DB succeeded, log warning if email alert failed, but report 200 to user
if (!$mailSent && !empty($mailError)) {
    error_log("[contact.php] Lead saved ({$leadId}), but email delivery failed: {$mailError}");
}

respond(200, true, 'Thank you. Your submission has been received.', $form, [
    'lead_id' => $leadId,
    'email_sent' => $mailSent,
    'email_error' => $mailError,
]);
