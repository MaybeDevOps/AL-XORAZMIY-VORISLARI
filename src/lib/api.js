const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:4000/api`
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  let payload;
  try {
    payload = contentType.includes('application/json')
      ? await response.json()
      : await response.text();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = typeof payload === 'object'
      ? payload.message || 'So‘rovni bajarishda xatolik yuz berdi.'
      : payload || 'So‘rovni bajarishda xatolik yuz berdi.';
    throw new ApiError(
      Array.isArray(message) ? message.join(' ') : message,
      response.status,
      payload,
    );
  }

  return payload;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  }),
  patch: (path, body) => request(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }),
  delete: (path) => request(path, { method: 'DELETE' }),
  auth: {
    register: (data) => request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    login: (data) => request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },
  courses: {
    list: () => request('/courses'),
    get: (slug) => request(`/courses/${encodeURIComponent(slug)}`),
    create: (data) => request('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id, data) => request(`/courses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
    remove: (id) => request(`/courses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  },
};
