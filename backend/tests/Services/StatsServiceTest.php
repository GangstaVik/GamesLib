<?php

declare(strict_types=1);

namespace Tests\Services;

use App\Models\Game;
use App\Repositories\GameRepository;
use App\Services\GameService;
use PHPUnit\Framework\TestCase;

final class StatsServiceTest extends TestCase
{
    private GameRepository $repo;
    private GameService $service;

    protected function setUp(): void
    {
        $this->repo = $this->createMock(GameRepository::class);
        $this->service = new GameService($this->repo);
    }

    public function testStatsReturnsZeroForNoGames(): void
    {
        $this->repo->expects($this->once())
            ->method('findByUser')
            ->with(1, 0, 999999)
            ->willReturn([]);

        $stats = $this->service->getStats(1);

        $this->assertSame(0, $stats['total_games']);
        $this->assertNull($stats['avg_rating']);
        $this->assertSame(0.0, $stats['total_spent']);
    }

    public function testStatsCalculatesAverages(): void
    {
        $g1 = new Game();
        $g1->rating = 8.0;
        $g1->price = 10.0;

        $g2 = new Game();
        $g2->rating = 6.0;
        $g2->price = 20.0;

        $this->repo->expects($this->once())
            ->method('findByUser')
            ->with(1, 0, 999999)
            ->willReturn([$g1, $g2]);

        $stats = $this->service->getStats(1);

        $this->assertSame(2, $stats['total_games']);
        $this->assertSame(7.0, $stats['avg_rating']);
        $this->assertSame(30.0, $stats['total_spent']);
    }

    public function testStatsHandlesNullRatings(): void
    {
        $g1 = new Game();
        $g1->rating = null;
        $g1->price = null;

        $g2 = new Game();
        $g2->rating = 9.0;
        $g2->price = null;

        $this->repo->expects($this->once())
            ->method('findByUser')
            ->with(1, 0, 999999)
            ->willReturn([$g1, $g2]);

        $stats = $this->service->getStats(1);

        $this->assertSame(2, $stats['total_games']);
        $this->assertSame(9.0, $stats['avg_rating']);
        $this->assertSame(0.0, $stats['total_spent']);
    }
}
