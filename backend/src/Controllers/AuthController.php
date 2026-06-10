<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Exceptions\AuthException;
use App\Exceptions\ValidationException;
use App\Services\AuthService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class AuthController
{
    private AuthService $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function register(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();
        $username = trim($body['username'] ?? '');
        $password = $body['password'] ?? '';

        if ($username === '' || $password === '') {
            return $this->json($response, [
                'error' => 'Username and password are required',
            ], 422);
        }

        try {
            $result = $this->authService->register($username, $password);
            return $this->json($response, $result, 201);
        } catch (ValidationException $e) {
            return $this->json($response, [
                'error'  => $e->getMessage(),
                'errors' => $e->getErrors(),
            ], 422);
        }
    }

    public function login(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();
        $username = trim($body['username'] ?? '');
        $password = $body['password'] ?? '';

        if ($username === '' || $password === '') {
            return $this->json($response, [
                'error' => 'Username and password are required',
            ], 422);
        }

        try {
            $result = $this->authService->login($username, $password);
            return $this->json($response, $result);
        } catch (AuthException $e) {
            return $this->json($response, [
                'error' => $e->getMessage(),
            ], 401);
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
