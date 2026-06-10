<?php

declare(strict_types=1);

use App\Controllers\GameController;
use App\Repositories\GameRepository;
use App\Services\GameService;
use Slim\App;

return function (App $app): void {
    $app->group('/api/v1/games', function (\Slim\Routing\RouteCollectorProxy $group) {
        $group->get('', function ($request, $response) {
            $pdo = getDbConnection();
            $repo = new GameRepository($pdo);
            $service = new GameService($repo);
            $controller = new GameController($service);
            return $controller->index($request, $response);
        });
        $group->post('', function ($request, $response) {
            $pdo = getDbConnection();
            $repo = new GameRepository($pdo);
            $service = new GameService($repo);
            $controller = new GameController($service);
            return $controller->create($request, $response);
        });
        $group->get('/{id}', function ($request, $response, $args) {
            $pdo = getDbConnection();
            $repo = new GameRepository($pdo);
            $service = new GameService($repo);
            $controller = new GameController($service);
            return $controller->show($request, $response, $args);
        });
        $group->put('/{id}', function ($request, $response, $args) {
            $pdo = getDbConnection();
            $repo = new GameRepository($pdo);
            $service = new GameService($repo);
            $controller = new GameController($service);
            return $controller->update($request, $response, $args);
        });
        $group->delete('/{id}', function ($request, $response, $args) {
            $pdo = getDbConnection();
            $repo = new GameRepository($pdo);
            $service = new GameService($repo);
            $controller = new GameController($service);
            return $controller->delete($request, $response, $args);
        });
    })->add(new \App\Middleware\AuthMiddleware());
};
