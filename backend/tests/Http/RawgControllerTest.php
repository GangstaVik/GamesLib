<?php

declare(strict_types=1);

namespace Tests\Http;

use App\Controllers\RawgController;
use App\Services\RawgService;
use PHPUnit\Framework\TestCase;
use Slim\Psr7\Factory\RequestFactory;
use Slim\Psr7\Factory\ResponseFactory;

final class RawgControllerTest extends TestCase
{
    private RawgService $service;
    private RawgController $controller;
    private ResponseFactory $responseFactory;

    protected function setUp(): void
    {
        $this->service = $this->createMock(RawgService::class);
        $this->controller = new RawgController($this->service);
        $this->responseFactory = new ResponseFactory();
    }

    public function testSearchReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('search')
            ->with('Elden Ring')
            ->willReturn([['id' => 1, 'title' => 'Elden Ring']]);

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/rawg/search?q=Elden+Ring')
            ->withQueryParams(['q' => 'Elden Ring']);

        $response = $this->controller->search($request, $this->responseFactory->createResponse());

        $this->assertSame(200, $response->getStatusCode());
    }

    public function testSearchReturns200WhenMissingQuery(): void
    {
        $this->service->expects($this->once())
            ->method('search')
            ->with('')
            ->willReturn([]);

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/rawg/search');

        $response = $this->controller->search($request, $this->responseFactory->createResponse());

        $this->assertSame(200, $response->getStatusCode());
        $this->assertSame('[]', (string)$response->getBody());
    }

    public function testDetailsReturns200(): void
    {
        $this->service->expects($this->once())
            ->method('getGameDetails')
            ->with(3498)
            ->willReturn(['id' => 3498, 'title' => 'Elden Ring']);

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/rawg/3498');

        $response = $this->controller->details($request, $this->responseFactory->createResponse(), ['id' => '3498']);

        $this->assertSame(200, $response->getStatusCode());
    }
}
