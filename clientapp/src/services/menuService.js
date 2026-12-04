import { apiGet, apiPost, apiPut, apiDelete } from './api';

export async function getAvailableMenuItems() {
  return await apiGet('/api/MenuItems/available');
}

export async function getAllMenuItems() {
  return await apiGet('/api/MenuItems');
}

export async function getMenuItemById(menuItemId) {
  return await apiGet(`/api/MenuItems/${menuItemId}`);
}

export async function createMenuItem(menuItem) {
  return await apiPost('/api/MenuItems', menuItem);
}

export async function updateMenuItem(menuItemId, menuItem) {
  return await apiPut(`/api/MenuItems/${menuItemId}`, menuItem);
}

export async function deleteMenuItem(menuItemId) {
  return await apiDelete(`/api/MenuItems/${menuItemId}`);
}