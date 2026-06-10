<?php

declare(strict_types=1);

namespace App\Models;

class User
{
    public ?int $id = null;
    public string $username = '';
    public string $password_hash = '';
    public string $created_at = '';
    public string $updated_at = '';
}
