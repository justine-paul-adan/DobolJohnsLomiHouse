
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');

function getHeaders() {
  const token = localStorage.getItem('token');

  return {
    'Content-Type': 'application/json',
    ...(token && {
      Authorization: `Bearer ${token}`,
    }),
  };
}

function getAuthHeaders() {
  const token = localStorage.getItem('token');

  return {
    ...(token && {
      Authorization: `Bearer ${token}`,
    }),
  };
}

async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.message ||
      `API request failed: ${response.status} ${response.statusText}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function apiGet(endpoint) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'GET',
    headers: getHeaders(),
  });

  return handleResponse(response);
}

export async function apiPost(endpoint, data) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function apiPostFormData(endpoint, formData) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData,
  });

  return handleResponse(response);
}

export async function apiPut(endpoint, data) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function apiPatch(endpoint, data) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function apiDelete(endpoint) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });

  return handleResponse(response);
}
