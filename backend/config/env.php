<?php

declare(strict_types=1);

use Dotenv\Dotenv;

/**
 * Load environment variables from .env file.
 * Returns an array of all config values.
 */
$envFile = __DIR__ . '/../.env';

if (file_exists($envFile)) {
    $dotenv = Dotenv::createImmutable(__DIR__ . '/..');
    $dotenv->load();
}

// Export config as constants and return array
$config = [
    'db' => [
        'host' => $_ENV['DB_HOST'] ?? 'localhost',
        'name' => $_ENV['DB_NAME'] ?? 'gameslib',
        'user' => $_ENV['DB_USER'] ?? 'root',
        'pass' => $_ENV['DB_PASS'] ?? '',
    ],
    'jwt' => [
        'secret' => $_ENV['JWT_SECRET'] ?? 'change-this-to-a-random-secret-key',
        'expiry' => (int)($_ENV['JWT_EXPIRY'] ?? 3600),
    ],
    'rawg' => [
        'api_key' => $_ENV['RAWG_API_KEY'] ?? '',
    ],
    'app' => [
        'env' => $_ENV['APP_ENV'] ?? 'prod',
    ],
];

define('APP_ENV', $config['app']['env']);
define('JWT_SECRET', $config['jwt']['secret']);
define('JWT_EXPIRY', $config['jwt']['expiry']);
define('RAWG_API_KEY', $config['rawg']['api_key']);

return $config;
