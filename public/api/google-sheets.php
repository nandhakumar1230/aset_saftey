<?php
declare(strict_types=1);

/**
 * Forwards a saved lead to a Google Apps Script web app. Sheets is an optional copy:
 * the MySQL submission remains successful if the webhook is unavailable.
 */
function forwardLeadToGoogleSheets(array $record, array $config, array $env): ?bool
{
    $sheetsConfig = $config['google_sheets'] ?? [];
    if (!is_array($sheetsConfig)) {
        $sheetsConfig = [];
    }

    $url = trim((string)(
        getenv('GOOGLE_SHEETS_WEBHOOK_URL') ?: ($env['GOOGLE_SHEETS_WEBHOOK_URL'] ?? $sheetsConfig['webhook_url'] ?? '')
    ));
    if ($url === '') {
        return null;
    }

    $token = trim((string)(
        getenv('GOOGLE_SHEETS_WEBHOOK_TOKEN') ?: ($env['GOOGLE_SHEETS_WEBHOOK_TOKEN'] ?? $sheetsConfig['webhook_token'] ?? '')
    ));
    $urlParts = parse_url($url);
    if (
        strlen($token) < 32
        || !is_array($urlParts)
        || ($urlParts['scheme'] ?? '') !== 'https'
        || strtolower((string)($urlParts['host'] ?? '')) !== 'script.google.com'
        || !preg_match('#^/macros/s/[^/]+/exec$#', (string)($urlParts['path'] ?? ''))
    ) {
        error_log('[google-sheets] Configuration is incomplete or invalid; lead remains saved in MySQL.');
        return false;
    }

    $payload = json_encode(
        array_merge($record, ['token' => $token]),
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );
    if ($payload === false) {
        error_log('[google-sheets] Could not encode lead payload; lead remains saved in MySQL.');
        return false;
    }

    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n",
            'content' => $payload,
            'timeout' => 8,
            'ignore_errors' => true,
            'follow_location' => 1,
            'max_redirects' => 5,
        ],
    ]);
    $response = @file_get_contents($url, false, $context);
    $status = 0;
    foreach ($http_response_header ?? [] as $header) {
        if (preg_match('#^HTTP/\S+\s+(\d{3})#', $header, $matches)) {
            $status = (int)$matches[1];
        }
    }

    $result = is_string($response) ? json_decode($response, true) : null;
    if ($status >= 200 && $status < 300 && is_array($result) && ($result['ok'] ?? false) === true) {
        return true;
    }

    error_log("[google-sheets] Webhook failed (HTTP {$status}); lead remains saved in MySQL.");
    return false;
}
