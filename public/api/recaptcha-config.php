<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

$config = [];
foreach ([__DIR__ . '/db-config.php', __DIR__ . '/../db-config.php'] as $configPath) {
    if (!is_file($configPath) || !is_readable($configPath)) {
        continue;
    }

    $loadedConfig = include $configPath;
    if (is_array($loadedConfig)) {
        $config = $loadedConfig;
        break;
    }
}

$recaptchaConfig = $config['recaptcha'] ?? null;
$siteKey = is_array($recaptchaConfig) ? ($recaptchaConfig['site_key'] ?? null) : null;
if (!is_string($siteKey) || trim($siteKey) === '') {
    http_response_code(503);
    echo json_encode(['ok' => false, 'message' => 'reCAPTCHA is not configured.']);
    exit;
}

echo json_encode(['ok' => true, 'siteKey' => trim($siteKey)], JSON_UNESCAPED_SLASHES);
