<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\User;
use PDO;

class UserRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function findByUsername(string $username): ?User
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE username = ?');
        $stmt->execute([$username]);
        $row = $stmt->fetch();

        if (!$row) {
            return null;
        }

        return $this->hydrate($row);
    }

    public function findById(int $id): ?User
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        if (!$row) {
            return null;
        }

        return $this->hydrate($row);
    }

    public function create(User $user): User
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO users (username, password_hash) VALUES (?, ?)'
        );
        $stmt->execute([$user->username, $user->password_hash]);
        $user->id = (int)$this->pdo->lastInsertId();
        return $user;
    }

    private function hydrate(array $row): User
    {
        $user = new User();
        $user->id = (int)$row['id'];
        $user->username = $row['username'];
        $user->password_hash = $row['password_hash'];
        $user->created_at = $row['created_at'] ?? '';
        $user->updated_at = $row['updated_at'] ?? '';
        return $user;
    }
}
