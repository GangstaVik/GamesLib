<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\RawgService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class RawgController
{
    private RawgService $rawgService;

    public function __construct(RawgService $rawgService)
    {
        $this->rawgService = $rawgService;
    }

    public function search(Request $request, Response $response): Response
    {
        $params = $request->getQueryParams();
        $query = trim($params['q'] ?? '');

        $results = $this->rawgService->search($query);

        return $this->json($response, $results);
    }

    public function details(Request $request, Response $response, array $args): Response
    {
        $rawgId = (int)($args['id'] ?? 0);

        if ($rawgId <= 0) {
            return $this->json($response, ['error' => 'Invalid RAWG ID'], 422);
        }

        $game = $this->rawgService->getGameDetails($rawgId);

        if ($game === null) {
            return $this->json($response, ['error' => 'Game not found on RAWG'], 404);
        }

        return $this->json($response, $game);
    }

    private function json(Response $response, mixed $data, int $status = 200): Response
    {
        $response->getBody()->write(json_encode($data, JSON_UNESCAPED_UNICODE));
        return $response
            ->withHeader('Content-Type', 'application/json')
            ->withStatus($status);
    }
}
