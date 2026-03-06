<?php

require_once __DIR__ . '/common.php';

speedtest_send_json(array(
    'ok' => true,
    'serverTime' => microtime(true),
    'serverDateIso' => gmdate('c'),
));
