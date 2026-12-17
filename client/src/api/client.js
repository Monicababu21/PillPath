const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'pillpath_auth_token';

let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, { status = 500, errors = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Storage may be unavailable in restricted contexts
  }
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Unable to reach the server. Please check your connection.', {
      status: 0,
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        errors: payload?.errors || {},
      }
    );
  }

  return payload;
}

export const authApi = {
  register(data) {
    return request('/auth/register', { method: 'POST', body: data, auth: false });
  },
  login(data) {
    return request('/auth/login', { method: 'POST', body: data, auth: false });
  },
  me() {
    return request('/auth/me');
  },
};

export const medicineApi = {
  getAll(params = {}) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    }
    const qs = searchParams.toString();
    return request(`/medicines${qs ? `?${qs}` : ''}`);
  },
  getById(id) {
    return request(`/medicines/${encodeURIComponent(id)}`);
  },
  create(data) {
    return request('/medicines', { method: 'POST', body: data });
  },
  update(id, data) {
    return request(`/medicines/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: data,
    });
  },
  remove(id) {
    return request(`/medicines/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
  markTaken(id) {
    return request(`/medicines/${encodeURIComponent(id)}/taken`, {
      method: 'PATCH',
    });
  },
};
