<?php

declare(strict_types=1);

namespace Tests\Http;

use App\Middleware\AuthMiddleware;
use Firebase\JWT\JWT;
use PHPUnit\Framework\TestCase;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Slim\Psr7\Factory\RequestFactory;
use Slim\Psr7\Response;

final class AuthMiddlewareTest extends TestCase
{
    private AuthMiddleware $middleware;

    protected function setUp(): void
    {
        $this->middleware = new AuthMiddleware();
    }

    public function testValidTokenPasses(): void
    {
        $token = JWT::encode([
            'sub' => 1,
            'username' => 'testuser',
            'exp' => time() + 3600,
            'iat' => time(),
        ], JWT_SECRET, 'HS256');

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games')
            ->withHeader('Authorization', 'Bearer ' . $token);

        $handler = $this->createMock(RequestHandlerInterface::class);
        $handler->expects($this->once())
            ->method('handle')
            ->with($this->callback(function (ServerRequestInterface $req) {
                return $req->getAttribute('user_id') === 1
                    && $req->getAttribute('username') === 'testuser';
            }))
            ->willReturn(new Response());

        $this->middleware->process($request, $handler);
    }

    public function testMissingTokenReturns401(): void
    {
        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games');

        $handler = $this->createMock(RequestHandlerInterface::class);
        $handler->expects($this->never())->method('handle');

        $response = $this->middleware->process($request, $handler);

        $this->assertSame(401, $response->getStatusCode());
        $body = json_decode((string)$response->getBody(), true);
        $this->assertArrayHasKey('error', $body);
    }

    public function testInvalidTokenReturns401(): void
    {
        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games')
            ->withHeader('Authorization', 'Bearer invalidtoken123');

        $handler = $this->createMock(RequestHandlerInterface::class);
        $handler->expects($this->never())->method('handle');

        $response = $this->middleware->process($request, $handler);

        $this->assertSame(401, $response->getStatusCode());
    }

    public function testExpiredTokenReturns401(): void
    {
        $token = JWT::encode([
            'sub' => 1,
            'exp' => time() - 3600,
            'iat' => time() - 7200,
        ], JWT_SECRET, 'HS256');

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games')
            ->withHeader('Authorization', 'Bearer ' . $token);

        $handler = $this->createMock(RequestHandlerInterface::class);
        $handler->expects($this->never())->method('handle');

        $response = $this->middleware->process($request, $handler);

        $this->assertSame(401, $response->getStatusCode());
    }
}
