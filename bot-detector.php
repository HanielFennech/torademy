<?php
$botUserAgents = [
    'googlebot',
    'bingbot',
    'slurp',
    'duckduckbot',
    'baiduspider',
    'yandexbot',
    'facebookexternalhit',
    'twitterbot',
    'rogerbot',
    'linkedinbot',
    'embedly',
    'quora link preview',
    'showyoubot',
    'outbrain',
    'pinterest',
    'developers.google.com',
    'slackbot',
    'vkshare',
    'w3c_validator',
    'whatsapp',
    'telegrambot'
];

function isBot($userAgent) {
    global $botUserAgents;
    $ua = strtolower($userAgent);
    foreach ($botUserAgents as $bot) {
        if (strpos($ua, $bot) !== false) {
            return true;
        }
    }
    return false;
}

$userAgent = isset($_SERVER['HTTP_USER_AGENT']) ? $_SERVER['HTTP_USER_AGENT'] : '';

// Récupère le path depuis le paramètre GET ou REQUEST_URI
$path = isset($_GET['path']) ? $_GET['path'] : (isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/');

// Nettoie le path
$path = parse_url($path, PHP_URL_PATH);
if (!$path) {
    $path = '/';
}

if (isBot($userAgent)) {
    // URL Supabase en dur (plus fiable que getenv)
    $supabaseUrl = 'https://cpwfgiqanzcomixsijqc.supabase.co';

    $prerenderUrl = $supabaseUrl . '/functions/v1/prerender?path=' . urlencode($path);

    $options = [
        'http' => [
            'method' => 'GET',
            'header' => "User-Agent: $userAgent\r\n",
            'timeout' => 10,
            'ignore_errors' => true
        ]
    ];
    $context = stream_context_create($options);

    $html = @file_get_contents($prerenderUrl, false, $context);

    if ($html !== false && strlen($html) > 100) {
        header('Content-Type: text/html; charset=utf-8');
        header('X-Prerendered: true');
        echo $html;
        exit;
    }

    // Fallback si prerender échoue
    header('X-Prerendered: failed');
}

// Pour les utilisateurs normaux ou si prerender échoue
include('index.html');
?>
