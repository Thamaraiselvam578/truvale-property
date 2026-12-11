/**
 * Lightweight API client for communicating with Express API.
 * In browser: calls relative /api/... or process.env.NEXT_PUBLIC_API_URL with credentials (cookies).
 * On server: calls process.env.API_BASE_URL.
 */

const API_BASE_URL =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api/v1';

export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiClient(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  let body = options.body;
  if (
    body &&
    typeof body === 'object' &&
    typeof window !== 'undefined' &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams)
  ) {
    body = JSON.stringify(body);
  } else if (body && typeof body === 'object' && typeof window === 'undefined') {
    body = JSON.stringify(body);
  }

  const response = await fetch(url, {
    ...options,
    body,
    headers,
    credentials: options.credentials || 'include',
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorData = payload?.error || {};
    throw new ApiError(
      response.status,
      errorData.code || 'HTTP_ERROR',
      errorData.message || `Request failed with status ${response.status}`,
      errorData.details || null
    );
  }

  return payload;
}
