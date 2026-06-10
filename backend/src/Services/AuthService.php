<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\AuthException;
use App\Exceptions\ValidationException;
use App\Models\User;
use App\Repositories\UserRepository;
use Firebase\JWT\JWT;

class AuthService
{
    private UserRepository $userRepo;

    public function __construct(UserRepository $userRepo)
    {
        $this->userRepo = $userRepo;
    }

    public function register(string $username, string $password): array
    {
        $username = trim($username);

        if (strlen($username) < 3) {
            throw new ValidationException(['username' => 'Username must be at least 3 characters']);
        }

        if (strlen($password) < 6) {
            throw new ValidationException(['password' => 'Password must be at least 6 characters']);
        }

        $existing = $this->userRepo->findByUsername($username);
        if ($existing !== null) {
            throw new ValidationException(['username' => 'Username already taken']);
        }

        $user = new User();
        $user->username = $username;
        $user->password_hash = password_hash($password, PASSWORD_BCRYPT);

        $this->userRepo->create($user);

        return [
            'token' => $this->generateToken($user),
            'user'  => [
                'id'       => $user->id,
                'username' => $user->username,
            ],
        ];
    }

    public function login(string $username, string $password): array
    {
        $user = $this->userRepo->findByUsername($username);

        if ($user === null || !password_verify($password, $user->password_hash)) {
            throw new AuthException('Invalid credentials');
        }

        return [
            'token' => $this->generateToken($user),
            'user'  => [
                'id'       => $user->id,
                'username' => $user->username,
            ],
        ];
    }

    private function generateToken(User $user): string
    {
        $payload = [
            'iss' => 'gameslib',
            'sub' => $user->id,
            'iat' => time(),
            'exp' => time() + JWT_EXPIRY,
            'username' => $user->username,
        ];

        return JWT::encode($payload, JWT_SECRET, 'HS256');
    }
}
