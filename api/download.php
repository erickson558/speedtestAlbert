<?php

require_once __DIR__ . '/common.php';

$size = isset($_GET['size']) ? (int) $_GET['size'] : 2000000;
$size = max(64 * 1024, min($size, 10 * 1024 * 1024));

speedtest_no_cache_binary_headers($size);

if (function_exists('apache_setenv')) {
    @apache_setenv('no-gzip', '1');
}
@ini_set('zlib.output_compression', '0');
@ini_set('output_buffering', 'off');
@ini_set('implicit_flush', '1');

while (ob_get_level() > 0) {
    ob_end_flush();
}
ob_implicit_flush(true);

$chunkSize = 64 * 1024;
if (function_exists('random_bytes')) {
    $chunk = random_bytes($chunkSize);
} elseif (function_exists('openssl_random_pseudo_bytes')) {
    $chunk = openssl_random_pseudo_bytes($chunkSize);
} else {
    $chunk = str_repeat('A', $chunkSize);
}

$sent = 0;
while ($sent < $size) {
    if (connection_aborted()) {
        break;
    }

    $remaining = $size - $sent;
    $toSend = min($chunkSize, $remaining);
    echo $toSend === $chunkSize ? $chunk : substr($chunk, 0, $toSend);
    flush();
    $sent += $toSend;
}
