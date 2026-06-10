<?php

declare(strict_types=1);

namespace Tests\Services;

use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Game;
use App\Repositories\GameRepository;
use App\Services\GameService;
use PHPUnit\Framework\TestCase;

final class GameServiceTest extends TestCase
{
    private GameRepository $repo;
    private GameService $service;

    protected function setUp(): void
    {
        $this->repo = $this->createMock(GameRepository::class);
        $this->service = new GameService($this->repo);
    }

    public function testCreateReturnsGame(): void
    {
        $data = [
            'title'    => 'Elden Ring',
            'rating'   => 9.5,
            'platform' => 'PC',
        ];

        $this->repo->expects($this->once())
            ->method('create')
            ->with($this->callback(fn(Game $g) => $g->title === 'Elden Ring'))
            ->willReturnCallback(function (Game $g) {
                $g->id = 1;
                return $g;
            });

        $result = $this->service->create(1, $data);

        $this->assertSame('Elden Ring', $result['title']);
        $this->assertSame(1, $result['user_id']);
    }

    public function testCreateThrowsOnEmptyTitle(): void
    {
        $this->expectException(ValidationException::class);

        $this->service->create(1, ['title' => '']);
    }

    public function testCreateThrowsOnMissingTitle(): void
    {
        $this->expectException(ValidationException::class);

        $this->service->create(1, []);
    }

    public function testUpdateReturnsGame(): void
    {
        $existing = new Game();
        $existing->id = 1;
        $existing->user_id = 1;
        $existing->title = 'Old Title';

        $this->repo->expects($this->once())
            ->method('findById')
            ->with(1)
            ->willReturn($existing);

        $this->repo->expects($this->once())
            ->method('update')
            ->with($this->callback(fn(Game $g) => $g->title === 'New Title'))
            ->willReturnCallback(function (Game $g) {
                return $g;
            });

        $result = $this->service->update(1, 1, ['title' => 'New Title']);

        $this->assertSame('New Title', $result['title']);
    }

    public function testUpdateThrowsOnWrongUser(): void
    {
        $existing = new Game();
        $existing->id = 1;
        $existing->user_id = 2;
        $existing->title = 'Some Game';

        $this->repo->expects($this->once())
            ->method('findById')
            ->with(1)
            ->willReturn($existing);

        $this->expectException(NotFoundException::class);

        $this->service->update(1, 1, ['title' => 'Hacked']);
    }

    public function testUpdateThrowsOnNotFound(): void
    {
        $this->repo->expects($this->once())
            ->method('findById')
            ->with(999)
            ->willReturn(null);

        $this->expectException(NotFoundException::class);

        $this->service->update(1, 999, ['title' => 'Nope']);
    }

    public function testDeleteRemovesGame(): void
    {
        $existing = new Game();
        $existing->id = 1;
        $existing->user_id = 1;
        $existing->title = 'Delete Me';

        $this->repo->expects($this->once())
            ->method('findById')
            ->with(1)
            ->willReturn($existing);

        $this->repo->expects($this->once())
            ->method('delete')
            ->with(1);

        $this->service->delete(1, 1);
        $this->assertTrue(true);
    }

    public function testDeleteThrowsOnWrongUser(): void
    {
        $existing = new Game();
        $existing->id = 1;
        $existing->user_id = 2;
        $existing->title = 'Not Yours';

        $this->repo->expects($this->once())
            ->method('findById')
            ->with(1)
            ->willReturn($existing);

        $this->expectException(NotFoundException::class);

        $this->service->delete(1, 1);
    }

    public function testListReturnsGames(): void
    {
        $game = new Game();
        $game->id = 1;
        $game->user_id = 1;
        $game->title = 'Game A';

        $this->repo->expects($this->once())
            ->method('findByUser')
            ->with(1, 0, 12)
            ->willReturn([$game]);

        $result = $this->service->list(1);

        $this->assertCount(1, $result);
        $this->assertSame('Game A', $result[0]['title']);
    }

    public function testGetReturnsGame(): void
    {
        $game = new Game();
        $game->id = 1;
        $game->user_id = 1;
        $game->title = 'My Game';

        $this->repo->expects($this->once())
            ->method('findById')
            ->with(1)
            ->willReturn($game);

        $result = $this->service->get(1, 1);

        $this->assertSame('My Game', $result['title']);
    }

    public function testGetThrowsOnWrongUser(): void
    {
        $game = new Game();
        $game->id = 1;
        $game->user_id = 2;
        $game->title = 'Not Yours';

        $this->repo->expects($this->once())
            ->method('findById')
            ->with(1)
            ->willReturn($game);

        $this->expectException(NotFoundException::class);

        $this->service->get(1, 1);
    }
}
