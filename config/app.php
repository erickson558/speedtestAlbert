<?php

$versionFile = __DIR__ . '/../VERSION';
$version = 'V0.0.0';

if (is_readable($versionFile)) {
    $raw = trim((string) file_get_contents($versionFile));
    if ($raw !== '') {
        $version = $raw;
    }
}

return array(
    'name' => 'Speedtest Albert',
    'version' => $version,
    'apiBase' => 'api',
);
