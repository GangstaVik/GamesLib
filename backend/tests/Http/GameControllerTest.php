<?php

declare(strict_types=1);

namespace Tests\Http;

use App\Controllers\GameController;
use App\Services\GameService;
use PHPUnit\Framework\TestCase;
use Slim\Psr7\Factory\RequestFactory;
use Slim\Psr7\Factory\ResponseFactory;

final class GameControllerTest extends TestCase
{
    private GameService $service;
    private GameController $controller;
    private ResponseFactory $responseFactory;

    protected function setUp(): void
    {
        $this->service = $this->createMock(GameService::class);
        $this->controller = new GameController($this->service);
        $this->responseFactory = new ResponseFactory();
    }

    public function testIndexReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('list')
            ->with(1, 1, 12)
            ->willReturn([]);

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games')
            ->withAttribute('user_id', 1);

        $response = $this->controller->index($request, $this->responseFactory->createResponse());

        $this->assertSame(200, $response->getStatusCode());
        $body = json_decode((string)$response->getBody(), true);
        $this->assertIsArray($body);
    }

    public function testCreateReturns201(): void
    {
        $this->service->expects($this->once())
            ->method('create')
            ->with(1, ['title' => 'Elden Ring'])
            ->willReturn(['id' => 1, 'title' => 'Elden Ring', 'user_id' => 1]);

        $request = (new RequestFactory())->createRequest('POST', '/api/v1/games')
            ->withAttribute('user_id', 1)
            ->withParsedBody(['title' => 'Elden Ring']);

        $response = $this->controller->create($request, $this->responseFactory->createResponse());

        $this->assertSame(201, $response->getStatusCode());
        $body = json_decode((string)$response->getBody(), true);
        $this->assertSame('Elden Ring', $body['title']);
    }

    public function testShowReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('get')
            ->with(1, 5)
            ->willReturn(['id' => 5, 'title' => 'My Game', 'user_id' => 1]);

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games/5')
            ->withAttribute('user_id', 1);

        $response = $this->controller->show($request, $this->responseFactory->createResponse(), ['id' => '5']);

        $this->assertSame(200, $response->getStatusCode());
    }

    public function testUpdateReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('update')
            ->with(1, 5, ['title' => 'Updated'])
            ->willReturn(['id' => 5, 'title' => 'Updated', 'user_id' => 1]);

        $request = (new RequestFactory())->createRequest('PUT', '/api/v1/games/5')
            ->withAttribute('user_id', 1)
            ->withParsedBody(['title' => 'Updated']);

        $response = $this->controller->update($request, $this->responseFactory->createResponse(), ['id' => '5']);

        $this->assertSame(200, $response->getStatusCode());
    }

    public function testDeleteReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('delete')
            ->with(1, 5);

        $request = (new RequestFactory())->createRequest('DELETE', '/api/v1/games/5')
            ->withAttribute('user_id', 1);

        $response = $this->controller->delete($request, $this->responseFactory->createResponse(), ['id' => '5']);

        $this->assertSame(200, $response->getStatusCode());
    }

    public function testShowReturns404(): void
    {
        $this->service->expects($this->once())
            ->method('get')
            ->with(1, 999)
            ->will($this->throwException(new \App\Exceptions\NotFoundException()));

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/games/999')
            ->withAttribute('user_id', 1);

        $response = $this->controller->show($request, $this->responseFactory->createResponse(), ['id' => '999']);

        $this->assertSame(404, $response->getStatusCode());
    }
}
