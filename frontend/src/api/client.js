function resolveApiBase() {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    return configured.endsWith('/api/v1') ? configured : `${configured}/api/v1`;
  }
  if (import.meta.env.PROD) {
    console.error('[CareerPilot] VITE_API_BASE_URL is not configured in production build.');
    return '/api/v1';
  }
  return 'http://localhost:5000/api/v1';
}

const API_BASE = resolveApiBase();

const TOKEN_KEY = 'cp_access_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiClientError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function rawFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = { ...(options.headers || {}) };
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include'
  });
}

let refreshPromise = null;

async function tryRefreshToken() {
  if (!refreshPromise) {
    refreshPromise = rawFetch('/auth/refresh', { method: 'POST', body: JSON.stringify({}) })
      .then(async (res) => {
        if (!res.ok) return null;
        const json = await res.json();
        const newToken = json?.data?.accessToken;
        if (newToken) setStoredToken(newToken);
        return newToken;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}, retryOn401 = true) {
  const res = await rawFetch(path, options);

  if (res.status === 401 && retryOn401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    const newToken = await tryRefreshToken();
    if (newToken) {
      return apiRequest(path, options, false);
    }
    setStoredToken(null);
  }

  if (options.responseType === 'blob') {
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new ApiClientError(text || `Download failed (${res.status})`, { status: res.status });
    }
    return res.blob();
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new ApiClientError(json?.error?.message || `Request failed with status ${res.status}`, {
      status: res.status,
      code: json?.error?.code || 'REQUEST_FAILED',
      details: json?.error?.details
    });
  }

  return json;
}

export const api = {
  get: (path) => apiRequest(path, { method: 'GET' }),
  post: (path, body) =>
    apiRequest(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {})
    }),
  patch: (path, body) =>
    apiRequest(path, {
      method: 'PATCH',
      body: JSON.stringify(body ?? {})
    }),
  delete: (path, body) =>
    apiRequest(path, {
      method: 'DELETE',
      body: body ? JSON.stringify(body) : undefined
    }),
  downloadBlob: (path) => apiRequest(path, { method: 'GET', responseType: 'blob' })
};
