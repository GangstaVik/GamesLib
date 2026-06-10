<?php

declare(strict_types=1);

namespace App\Services;

class RawgService
{
    private const BASE_URL = 'https://api.rawg.io/api';

    private string $apiKey;

    public function __construct()
    {
        $this->apiKey = defined('RAWG_API_KEY') ? RAWG_API_KEY : '';
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function search(string $query, int $pageSize = 12): array
    {
        $query = trim($query);

        if ($this->apiKey === '') {
            return [];
        }

        if ($query === '') {
            return $this->getPopular($pageSize);
        }

        $url = self::BASE_URL . '/games?key=' . $this->apiKey
             . '&search=' . urlencode($query)
             . '&page_size=' . $pageSize;

        $response = @file_get_contents($url);

        if ($response === false) {
            return [];
        }

        $data = json_decode($response, true);

        if (!isset($data['results'])) {
            return [];
        }

        $results = [];
        foreach ($data['results'] as $item) {
            $results[] = [
                'id'          => $item['id'],
                'slug'        => $item['slug'],
                'title'       => $item['name'],
                'rating'      => $item['rating'] ?? null,
                'release_date' => $item['released'] ?? null,
                'platform'    => $this->extractPlatforms($item['platforms'] ?? []),
                'cover_image' => $item['background_image'] ?? null,
            ];
        }

        return $results;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function getGameDetails(int $rawgId): ?array
    {
        if ($this->apiKey === '') {
            return null;
        }

        $url = self::BASE_URL . '/games/' . $rawgId . '?key=' . $this->apiKey;

        $response = @file_get_contents($url);

        if ($response === false) {
            return null;
        }

        $item = json_decode($response, true);

        if (!isset($item['id'])) {
            return null;
        }

        return [
            'id'          => $item['id'],
            'slug'        => $item['slug'],
            'title'       => $item['name'],
            'rating'      => $item['rating'] ?? null,
            'release_date' => $item['released'] ?? null,
            'platform'    => $this->extractPlatforms($item['platforms'] ?? []),
            'cover_image' => $item['background_image'] ?? null,
            'description' => $item['description_raw'] ?? null,
            'genres'      => array_map(fn(array $g) => $g['name'], $item['genres'] ?? []),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function getPopular(int $pageSize = 12): array
    {
        if ($this->apiKey === '') {
            return [];
        }

        $url = self::BASE_URL . '/games?key=' . $this->apiKey
             . '&ordering=-rating_added'
             . '&page_size=' . $pageSize;

        $response = @file_get_contents($url);

        if ($response === false) {
            return [];
        }

        $data = json_decode($response, true);

        if (!isset($data['results'])) {
            return [];
        }

        return $this->formatResults($data['results']);
    }

    /**
     * @param array<int, array<string, mixed>> $items
     * @return array<int, array<string, mixed>>
     */
    private function formatResults(array $items): array
    {
        $results = [];
        foreach ($items as $item) {
            $results[] = [
                'id'           => $item['id'],
                'slug'         => $item['slug'],
                'name'         => $item['name'],
                'title'        => $item['name'],
                'rating'       => $item['rating'] ?? null,
                'rating_top'   => $item['rating_top'] ?? null,
                'metacritic'   => $item['metacritic'] ?? null,
                'released'     => $item['released'] ?? null,
                'release_date' => $item['released'] ?? null,
                'background_image' => $item['background_image'] ?? null,
                'platforms'    => $item['platforms'] ?? [],
                'genres'       => $item['genres'] ?? [],
            ];
        }

        return $results;
    }

    /**
     * @param array<int, array<string, mixed>> $platforms
     */
    private function extractPlatforms(array $platforms): string
    {
        $names = [];
        foreach ($platforms as $entry) {
            if (isset($entry['platform']['name'])) {
                $names[] = $entry['platform']['name'];
            }
        }
        return implode(', ', $names);
    }
}
