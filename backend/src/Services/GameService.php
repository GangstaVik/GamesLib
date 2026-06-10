<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Game;
use App\Repositories\GameRepository;

class GameService
{
    private GameRepository $gameRepo;

    public function __construct(GameRepository $gameRepo)
    {
        $this->gameRepo = $gameRepo;
    }

    public function create(int $userId, array $data): array
    {
        $title = trim($data['title'] ?? '');
        if ($title === '') {
            throw new ValidationException(['title' => 'Title is required']);
        }

        $game = new Game();
        $game->user_id = $userId;
        $game->title = $title;
        $game->rating = isset($data['rating']) ? (float)$data['rating'] : null;
        $game->release_date = $data['release_date'] ?? null;
        $game->platform = $data['platform'] ?? null;
        $game->cover_image = $data['cover_image'] ?? null;
        $game->comment = $data['comment'] ?? null;
        $game->price = isset($data['price']) ? (float)$data['price'] : null;
        $game->rawg_id = isset($data['rawg_id']) ? (int)$data['rawg_id'] : null;
        $game->rawg_slug = $data['rawg_slug'] ?? null;

        $this->gameRepo->create($game);

        return $this->toArray($game);
    }

    public function update(int $userId, int $gameId, array $data): array
    {
        $game = $this->gameRepo->findById($gameId);

        if ($game === null || $game->user_id !== $userId) {
            throw new NotFoundException('Game not found');
        }

        if (isset($data['title'])) {
            $title = trim($data['title']);
            if ($title === '') {
                throw new ValidationException(['title' => 'Title cannot be empty']);
            }
            $game->title = $title;
        }
        if (array_key_exists('rating', $data)) {
            $game->rating = $data['rating'] !== null ? (float)$data['rating'] : null;
        }
        if (array_key_exists('release_date', $data)) {
            $game->release_date = $data['release_date'];
        }
        if (array_key_exists('platform', $data)) {
            $game->platform = $data['platform'];
        }
        if (array_key_exists('cover_image', $data)) {
            $game->cover_image = $data['cover_image'];
        }
        if (array_key_exists('comment', $data)) {
            $game->comment = $data['comment'];
        }
        if (array_key_exists('price', $data)) {
            $game->price = $data['price'] !== null ? (float)$data['price'] : null;
        }

        $this->gameRepo->update($game);

        return $this->toArray($game);
    }

    public function delete(int $userId, int $gameId): void
    {
        $game = $this->gameRepo->findById($gameId);

        if ($game === null || $game->user_id !== $userId) {
            throw new NotFoundException('Game not found');
        }

        $this->gameRepo->delete($gameId);
    }

    public function list(int $userId, int $page = 1, int $perPage = 12): array
    {
        $offset = ($page - 1) * $perPage;
        $games = $this->gameRepo->findByUser($userId, $offset, $perPage);

        return array_map(fn(Game $g) => $this->toArray($g), $games);
    }

    public function get(int $userId, int $gameId): array
    {
        $game = $this->gameRepo->findById($gameId);

        if ($game === null || $game->user_id !== $userId) {
            throw new NotFoundException('Game not found');
        }

        return $this->toArray($game);
    }

    public function getStats(int $userId): array
    {
        $games = $this->gameRepo->findByUser($userId, 0, 999999);
        $total = count($games);

        if ($total === 0) {
        return [
            'total_games' => 0,
            'avg_rating'  => null,
            'total_spent' => 0.0,
        ];
        }

        $ratings = array_filter(array_map(fn(Game $g) => $g->rating, $games), fn($r) => $r !== null);
        $prices  = array_filter(array_map(fn(Game $g) => $g->price, $games), fn($p) => $p !== null);

        return [
            'total_games' => $total,
            'avg_rating'  => count($ratings) > 0 ? round(array_sum($ratings) / count($ratings), 1) : null,
            'total_spent' => count($prices) > 0 ? round(array_sum($prices), 2) : 0.0,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(Game $game): array
    {
        return [
            'id'           => $game->id,
            'user_id'      => $game->user_id,
            'rawg_id'      => $game->rawg_id,
            'rawg_slug'    => $game->rawg_slug,
            'title'        => $game->title,
            'rating'       => $game->rating,
            'release_date' => $game->release_date,
            'platform'     => $game->platform,
            'cover_image'  => $game->cover_image,
            'comment'      => $game->comment,
            'price'        => $game->price,
            'added_at'     => $game->added_at,
        ];
    }
}
