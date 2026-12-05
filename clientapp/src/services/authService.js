
import { apiPost } from './api';

export async function login(credentials) {
  const response = await apiPost('/api/Auth/login', credentials);

  localStorage.setItem('token', response.token);

  localStorage.setItem(
    'user',
    JSON.stringify({
      userId: response.userId,
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      phoneNumber: response.phoneNumber,
      role: response.role,
      expiration: response.expiration,
    })
  );

  return response;
}

export async function register(userData) {
  return await apiPost('/api/Auth/register', userData);
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function getStoredUser() {
  const user = localStorage.getItem('user');

  return user ? JSON.parse(user) : null;
}
