<?php

require_once __DIR__ . '/common.php';

$start = microtime(true);
$raw = file_get_contents('php://input');
$bytes = $raw === false ? 0 : strlen($raw);
$durationMs = (microtime(true) - $start) * 1000;

speedtest_send_json(array(
    'ok' => true,
    'receivedBytes' => $bytes,
    'processingMs' => round($durationMs, 2),
));
