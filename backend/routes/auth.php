<?php

declare(strict_types=1);

use App\Controllers\AuthController;
use App\Repositories\UserRepository;
use App\Services\AuthService;
use Slim\App;

return function (App $app): void {
    $app->post('/api/v1/auth/register', function ($request, $response) {
        $pdo = getDbConnection();
        $repo = new UserRepository($pdo);
        $service = new AuthService($repo);
        $controller = new AuthController($service);
        return $controller->register($request, $response);
    });

    $app->post('/api/v1/auth/login', function ($request, $response) {
        $pdo = getDbConnection();
        $repo = new UserRepository($pdo);
        $service = new AuthService($repo);
        $controller = new AuthController($service);
        return $controller->login($request, $response);
    });
};
