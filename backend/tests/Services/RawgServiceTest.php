<?php

declare(strict_types=1);

namespace Tests\Services;

use App\Services\RawgService;
use PHPUnit\Framework\TestCase;

final class RawgServiceTest extends TestCase
{
    private RawgService $service;

    protected function setUp(): void
    {
        $this->service = new RawgService();
    }

    public function testSearchReturnsArray(): void
    {
        $results = $this->service->search('Elden Ring');
        $this->assertIsArray($results);
    }

    public function testSearchReturnsEmptyWhenNoKey(): void
    {
        // RAWG_API_KEY is not set in test env
        $results = $this->service->search('NonexistentGameXYZ');
        $this->assertSame([], $results);
    }

    public function testGetGameDetailsReturnsNullWhenNoKey(): void
    {
        $result = $this->service->getGameDetails(999999);
        $this->assertNull($result);
    }

    public function testSearchHandlesEmptyQuery(): void
    {
        $results = $this->service->search('');
        $this->assertSame([], $results);
    }
}
