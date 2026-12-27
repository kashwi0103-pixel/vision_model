export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, ''),
  useMock: (import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() === 'true',
};

export class ApiError extends Error {
  status: number;
  endpoint: string;

  constructor(message: string, status: number, endpoint: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.endpoint = endpoint;
  }
}

/**
 * Low-level HTTP helper for the FastAPI backend.
 * Never silently falls back to mock data when a real request fails.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_CONFIG.baseUrl}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new ApiError(
      detail || `Request failed with status ${response.status}`,
      response.status,
      endpoint
    );
  }

  return response.json() as Promise<T>;
}
