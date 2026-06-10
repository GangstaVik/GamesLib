<?php

declare(strict_types=1);

namespace Tests\Http;

use App\Controllers\AuthController;
use App\Services\AuthService;
use PHPUnit\Framework\TestCase;
use Psr\Http\Message\ResponseInterface;
use Slim\Psr7\Factory\RequestFactory;
use Slim\Psr7\Factory\ResponseFactory;
use Slim\Psr7\Factory\StreamFactory;

final class AuthControllerTest extends TestCase
{
    private AuthService $service;
    private AuthController $controller;
    private ResponseFactory $responseFactory;

    protected function setUp(): void
    {
        $this->service = $this->createMock(AuthService::class);
        $this->controller = new AuthController($this->service);
        $this->responseFactory = new ResponseFactory();
    }

    public function testRegisterReturns201(): void
    {
        $this->service->expects($this->once())
            ->method('register')
            ->with('testuser', 'password123')
            ->willReturn([
                'token' => 'jwt-token',
                'user'  => ['id' => 1, 'username' => 'testuser'],
            ]);

        $request = (new RequestFactory())->createRequest('POST', '/api/v1/auth/register')
            ->withParsedBody([
                'username' => 'testuser',
                'password' => 'password123',
            ]);

        $response = $this->controller->register($request, $this->responseFactory->createResponse());

        $this->assertSame(201, $response->getStatusCode());
        $body = json_decode((string)$response->getBody(), true);
        $this->assertArrayHasKey('token', $body);
        $this->assertArrayHasKey('user', $body);
    }

    public function testLoginReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('login')
            ->with('testuser', 'password123')
            ->willReturn([
                'token' => 'jwt-token',
                'user'  => ['id' => 1, 'username' => 'testuser'],
            ]);

        $request = (new RequestFactory())->createRequest('POST', '/api/v1/auth/login')
            ->withParsedBody([
                'username' => 'testuser',
                'password' => 'password123',
            ]);

        $response = $this->controller->login($request, $this->responseFactory->createResponse());

        $this->assertSame(200, $response->getStatusCode());
        $body = json_decode((string)$response->getBody(), true);
        $this->assertArrayHasKey('token', $body);
    }

    public function testRegisterMissingFields(): void
    {
        $request = (new RequestFactory())->createRequest('POST', '/api/v1/auth/register')
            ->withParsedBody([]);

        $response = $this->controller->register($request, $this->responseFactory->createResponse());

        $this->assertSame(422, $response->getStatusCode());
    }
}
