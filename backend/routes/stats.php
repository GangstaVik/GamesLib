<?php

declare(strict_types=1);

use App\Controllers\StatsController;
use App\Repositories\GameRepository;
use App\Services\GameService;
use Slim\App;

return function (App $app): void {
    $app->get('/api/v1/stats', function ($request, $response) {
        $pdo = getDbConnection();
        $repo = new GameRepository($pdo);
        $service = new GameService($repo);
        $controller = new StatsController($service);
        return $controller->index($request, $response);
    })->add(new \App\Middleware\AuthMiddleware());
};
