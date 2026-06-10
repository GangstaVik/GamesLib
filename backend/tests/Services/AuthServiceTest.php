<?php

declare(strict_types=1);

namespace Tests\Services;

use App\Exceptions\AuthException;
use App\Exceptions\ValidationException;
use App\Models\User;
use App\Repositories\UserRepository;
use App\Services\AuthService;
use Firebase\JWT\JWT;
use PHPUnit\Framework\TestCase;

final class AuthServiceTest extends TestCase
{
    private UserRepository $repo;
    private AuthService $service;

    protected function setUp(): void
    {
        $this->repo = $this->createMock(UserRepository::class);
        $this->service = new AuthService($this->repo);
    }

    public function testRegisterCreatesUserAndReturnsToken(): void
    {
        $this->repo->expects($this->once())
            ->method('findByUsername')
            ->with('testuser')
            ->willReturn(null);

        $this->repo->expects($this->once())
            ->method('create')
            ->with($this->callback(fn(User $u) => $u->username === 'testuser'))
            ->willReturnCallback(function (User $u) {
                $u->id = 1;
                return $u;
            });

        $result = $this->service->register('testuser', 'password123');

        $this->assertArrayHasKey('token', $result);
        $this->assertArrayHasKey('user', $result);
        $this->assertSame('testuser', $result['user']['username']);
    }

    public function testRegisterThrowsOnDuplicateUsername(): void
    {
        $existing = new User();
        $existing->id = 1;
        $existing->username = 'testuser';

        $this->repo->expects($this->once())
            ->method('findByUsername')
            ->with('testuser')
            ->willReturn($existing);

        try {
            $this->service->register('testuser', 'password123');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertSame('Username already taken', $e->getErrors()['username']);
        }
    }

    public function testRegisterThrowsOnShortUsername(): void
    {
        try {
            $this->service->register('ab', 'password123');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertSame('Username must be at least 3 characters', $e->getErrors()['username']);
        }
    }

    public function testRegisterThrowsOnShortPassword(): void
    {
        try {
            $this->service->register('testuser', '12345');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertSame('Password must be at least 6 characters', $e->getErrors()['password']);
        }
    }

    public function testLoginReturnsTokenWithValidCredentials(): void
    {
        $user = new User();
        $user->id = 1;
        $user->username = 'testuser';
        $user->password_hash = password_hash('password123', PASSWORD_BCRYPT);

        $this->repo->expects($this->once())
            ->method('findByUsername')
            ->with('testuser')
            ->willReturn($user);

        $result = $this->service->login('testuser', 'password123');

        $this->assertArrayHasKey('token', $result);
        $this->assertArrayHasKey('user', $result);
        $this->assertSame('testuser', $result['user']['username']);
    }

    public function testLoginThrowsOnWrongPassword(): void
    {
        $user = new User();
        $user->id = 1;
        $user->username = 'testuser';
        $user->password_hash = password_hash('password123', PASSWORD_BCRYPT);

        $this->repo->expects($this->once())
            ->method('findByUsername')
            ->with('testuser')
            ->willReturn($user);

        $this->expectException(AuthException::class);
        $this->expectExceptionMessage('Invalid credentials');

        $this->service->login('testuser', 'wrongpassword');
    }

    public function testLoginThrowsOnNonexistentUser(): void
    {
        $this->repo->expects($this->once())
            ->method('findByUsername')
            ->with('nobody')
            ->willReturn(null);

        $this->expectException(AuthException::class);
        $this->expectExceptionMessage('Invalid credentials');

        $this->service->login('nobody', 'password123');
    }
}
