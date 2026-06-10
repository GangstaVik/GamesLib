<?php

declare(strict_types=1);

namespace Tests\Http;

use App\Controllers\StatsController;
use App\Services\GameService;
use PHPUnit\Framework\TestCase;
use Slim\Psr7\Factory\RequestFactory;
use Slim\Psr7\Factory\ResponseFactory;

final class StatsControllerTest extends TestCase
{
    private GameService $service;
    private StatsController $controller;
    private ResponseFactory $responseFactory;

    protected function setUp(): void
    {
        $this->service = $this->createMock(GameService::class);
        $this->controller = new StatsController($this->service);
        $this->responseFactory = new ResponseFactory();
    }

    public function testIndexReturnsStats(): void
    {
        $this->service->expects($this->once())
            ->method('getStats')
            ->with(1)
            ->willReturn(['total_games' => 5, 'avg_rating' => 7.5, 'total_spent' => 100.0]);

        $request = (new RequestFactory())->createRequest('GET', '/api/v1/stats')
            ->withAttribute('user_id', 1);

        $response = $this->controller->index($request, $this->responseFactory->createResponse());

        $this->assertSame(200, $response->getStatusCode());
        $body = json_decode((string)$response->getBody(), true);
        $this->assertSame(5, $body['total_games']);
    }
}
