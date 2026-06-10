<?php

declare(strict_types=1);

use App\Controllers\RawgController;
use App\Services\RawgService;
use Slim\App;

return function (App $app): void {
    $app->group('/api/v1/rawg', function (\Slim\Routing\RouteCollectorProxy $group) {
        $group->get('/search', function ($request, $response) {
            $service = new RawgService();
            $controller = new RawgController($service);
            return $controller->search($request, $response);
        });
        $group->get('/{id}', function ($request, $response, $args) {
            $service = new RawgService();
            $controller = new RawgController($service);
            return $controller->details($request, $response, $args);
        });
    })->add(new \App\Middleware\AuthMiddleware());
};
