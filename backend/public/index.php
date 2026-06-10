<?php

declare(strict_types=1);

use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

// Load environment configuration
$config = require __DIR__ . '/../config/env.php';

// Database connection factory
require __DIR__ . '/../config/database.php';

$app = AppFactory::create();

// Middleware
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();

// Error middleware
$errorMiddleware = require __DIR__ . '/../src/Middleware/ErrorMiddleware.php';
$errorMiddleware($app);

// Health check route
$app->get('/', function ($request, $response) {
    $payload = json_encode([
        'status'    => 'ok',
        'timestamp' => time(),
    ]);
    $response->getBody()->write($payload);
    return $response->withHeader('Content-Type', 'application/json');
});

// Load API routes
(require __DIR__ . '/../routes/api.php')($app);

$app->run();
