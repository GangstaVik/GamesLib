<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Game;
use PDO;

class GameRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(Game $game): Game
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO games (user_id, rawg_id, rawg_slug, title, rating, release_date, platform, cover_image, comment, price)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $game->user_id,
            $game->rawg_id,
            $game->rawg_slug,
            $game->title,
            $game->rating,
            $game->release_date,
            $game->platform,
            $game->cover_image,
            $game->comment,
            $game->price,
        ]);
        $game->id = (int)$this->pdo->lastInsertId();
        return $game;
    }

    public function findById(int $id): ?Game
    {
        $stmt = $this->pdo->prepare('SELECT * FROM games WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        return $row ? $this->hydrate($row) : null;
    }

    /**
     * @return Game[]
     */
    public function findByUser(int $userId, int $offset = 0, int $limit = 12): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM games WHERE user_id = ? ORDER BY added_at DESC LIMIT ? OFFSET ?'
        );
        $stmt->execute([$userId, $limit, $offset]);
        $rows = $stmt->fetchAll();

        return array_map(fn(array $row) => $this->hydrate($row), $rows);
    }

    public function findCountByUser(int $userId): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM games WHERE user_id = ?');
        $stmt->execute([$userId]);
        return (int)$stmt->fetchColumn();
    }

    public function update(Game $game): Game
    {
        $stmt = $this->pdo->prepare(
            'UPDATE games SET rawg_id=?, rawg_slug=?, title=?, rating=?, release_date=?,
             platform=?, cover_image=?, comment=?, price=? WHERE id=?'
        );
        $stmt->execute([
            $game->rawg_id,
            $game->rawg_slug,
            $game->title,
            $game->rating,
            $game->release_date,
            $game->platform,
            $game->cover_image,
            $game->comment,
            $game->price,
            $game->id,
        ]);
        return $game;
    }

    public function delete(int $id): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM games WHERE id = ?');
        $stmt->execute([$id]);
    }

    private function hydrate(array $row): Game
    {
        $game = new Game();
        $game->id = (int)$row['id'];
        $game->user_id = (int)$row['user_id'];
        $game->rawg_id = $row['rawg_id'] !== null ? (int)$row['rawg_id'] : null;
        $game->rawg_slug = $row['rawg_slug'];
        $game->title = $row['title'];
        $game->rating = $row['rating'] !== null ? (float)$row['rating'] : null;
        $game->release_date = $row['release_date'];
        $game->platform = $row['platform'];
        $game->cover_image = $row['cover_image'];
        $game->comment = $row['comment'];
        $game->price = $row['price'] !== null ? (float)$row['price'] : null;
        $game->added_at = $row['added_at'] ?? '';
        $game->updated_at = $row['updated_at'] ?? '';
        return $game;
    }
}
