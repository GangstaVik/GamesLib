/**
 * GamesLib API Client
 * Centralized HTTP client for the Slim 4 backend with JWT auth.
 */

const API_BASE = '/api/v1';

// --- Token management ---

function getToken() {
  return localStorage.getItem('gameslib_token');
}

function setToken(token) {
  if (token) {
    localStorage.setItem('gameslib_token', token);
  } else {
    localStorage.removeItem('gameslib_token');
  }
}

function getAuthHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// --- Generic helpers ---

async function request(method, path, options = {}) {
  const { body, params } = options;

  let url = `${API_BASE}${path}`;
  if (params) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const qstr = qs.toString();
    if (qstr) url += `?${qstr}`;
  }

  const headers = {
    ...getAuthHeaders(),
  };

  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
  });

  // Handle 401 — token expired or invalid
  if (res.status === 401) {
    setToken(null);
    throw new AuthError('Session expired. Please login again.');
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.error || `Request failed with status ${res.status}`;
    throw new ApiError(msg, res.status, data?.errors);
  }

  return data;
}

// --- Custom error classes ---

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export class AuthError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthError';
  }
}

// --- Auth API ---

export async function register(username, password) {
  const data = await request('POST', '/auth/register', {
    body: { username, password },
  });
  setToken(data.token);
  return data;
}

export async function login(username, password) {
  const data = await request('POST', '/auth/login', {
    body: { username, password },
  });
  setToken(data.token);
  return data;
}

export function logout() {
  setToken(null);
}

export function isAuthenticated() {
  return !!getToken();
}

// --- Games CRUD API ---

export async function getGames(page = 1, perPage = 50) {
  return request('GET', '/games', { params: { page, per_page: perPage } });
}

export async function getGame(id) {
  return request('GET', `/games/${id}`);
}

export async function createGame(gameData) {
  return request('POST', '/games', { body: gameData });
}

export async function updateGame(id, gameData) {
  return request('PUT', `/games/${id}`, { body: gameData });
}

export async function deleteGame(id) {
  return request('DELETE', `/games/${id}`);
}

// --- RAWG Proxy API ---

export async function searchRawg(query, page = 1) {
  return request('GET', '/rawg/search', { params: { q: query, page } });
}

export async function getRawgDetails(id) {
  return request('GET', `/rawg/${id}`);
}

// --- Stats API ---

export async function getStats() {
  return request('GET', '/stats');
}
