/**
 * RAWG API Proxy — routes requests through the Slim backend to hide the API key.
 * Kept for backward compatibility with DiscoverView and GameDetailModal.
 */
import { searchRawg, getRawgDetails } from './api';

export async function searchGames(query, page = 1, pageSize = 12) {
  const data = await searchRawg(query, page);
  // Backend proxy returns a plain array — wrap in RAWG-compatible shape
  return {
    results: Array.isArray(data) ? data : [],
    count: Array.isArray(data) ? data.length : 0,
  };
}

export async function getGameDetails(id) {
  return getRawgDetails(id);
}

export async function getGameScreenshots(id) {
  try {
    const data = await getRawgDetails(id);
    return { results: data.screenshots || [] };
  } catch {
    return { results: [] };
  }
}

export async function getPopularGames(page = 1, pageSize = 12) {
  const data = await searchRawg('', page);
  return {
    results: Array.isArray(data) ? data : [],
    count: Array.isArray(data) ? data.length : 0,
  };
}
