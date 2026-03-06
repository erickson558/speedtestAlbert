<?php

function speedtest_send_json($data)
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    echo json_encode($data);
}

function speedtest_no_cache_binary_headers($size)
{
    header('Content-Type: application/octet-stream');
    header('Content-Length: ' . (int) $size);
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
}
