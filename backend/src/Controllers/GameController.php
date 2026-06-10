<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Services\GameService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class GameController
{
    private GameService $gameService;

    public function __construct(GameService $gameService)
    {
        $this->gameService = $gameService;
    }

    public function index(Request $request, Response $response): Response
    {
        $userId = $request->getAttribute('user_id');
        $params = $request->getQueryParams();
        $page = max(1, (int)($params['page'] ?? 1));
        $perPage = min(50, max(1, (int)($params['per_page'] ?? 12)));

        $games = $this->gameService->list($userId, $page, $perPage);
        return $this->json($response, $games);
    }

    public function show(Request $request, Response $response, array $args): Response
    {
        $userId = $request->getAttribute('user_id');
        $gameId = (int)($args['id'] ?? 0);

        try {
            $game = $this->gameService->get($userId, $gameId);
            return $this->json($response, $game);
        } catch (NotFoundException $e) {
            return $this->json($response, ['error' => 'Game not found'], 404);
        }
    }

    public function create(Request $request, Response $response): Response
    {
        $userId = $request->getAttribute('user_id');
        $body = $request->getParsedBody();

        if (!is_array($body)) {
            return $this->json($response, ['error' => 'Invalid JSON body'], 400);
        }

        try {
            $game = $this->gameService->create($userId, $body);
            return $this->json($response, $game, 201);
        } catch (ValidationException $e) {
            return $this->json($response, [
                'error'  => $e->getMessage(),
                'errors' => $e->getErrors(),
            ], 422);
        }
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $userId = $request->getAttribute('user_id');
        $gameId = (int)($args['id'] ?? 0);
        $body = $request->getParsedBody();

        if (!is_array($body)) {
            return $this->json($response, ['error' => 'Invalid JSON body'], 400);
        }

        try {
            $game = $this->gameService->update($userId, $gameId, $body);
            return $this->json($response, $game);
        } catch (NotFoundException $e) {
            return $this->json($response, ['error' => 'Game not found'], 404);
        } catch (ValidationException $e) {
            return $this->json($response, [
                'error'  => $e->getMessage(),
                'errors' => $e->getErrors(),
            ], 422);
        }
    }

    public function delete(Request $request, Response $response, array $args): Response
    {
        $userId = $request->getAttribute('user_id');
        $gameId = (int)($args['id'] ?? 0);

        try {
            $this->gameService->delete($userId, $gameId);
            return $this->json($response, ['message' => 'Deleted'], 200);
        } catch (NotFoundException $e) {
            return $this->json($response, ['error' => 'Game not found'], 404);
        }
    }

    private function json(Response $response, mixed $data, int $status = 200): Response
    {
        $response->getBody()->write(json_encode($data, JSON_UNESCAPED_UNICODE));
        return $response
            ->withHeader('Content-Type', 'application/json')
            ->withStatus($status);
    }
}
