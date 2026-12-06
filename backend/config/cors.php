<?php

$frontendOrigins = array_values(array_filter(
    array_map(
        static fn (string $origin): string => rtrim(trim($origin), '/'),
        explode(',', (string) env('FRONTEND_URL', ''))
    ),
    static fn (string $origin): bool => $origin !== ''
));

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Membatasi akses CORS hanya ke origin frontend resmi dari FRONTEND_URL (.env)
    | dengan fallback development localhost:5173 & 127.0.0.1:5173 (SOP Poin 1 & OWASP ZAP).
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => !empty($frontendOrigins)
        ? $frontendOrigins
        : ['http://localhost:5173', 'http://127.0.0.1:5173'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
