<?php

declare(strict_types=1);

namespace App\Models;

class Game
{
    public ?int $id = null;
    public int $user_id = 0;
    public ?int $rawg_id = null;
    public ?string $rawg_slug = null;
    public string $title = '';
    public ?float $rating = null;
    public ?string $release_date = null;
    public ?string $platform = null;
    public ?string $cover_image = null;
    public ?string $comment = null;
    public ?float $price = null;
    public string $added_at = '';
    public string $updated_at = '';
}
