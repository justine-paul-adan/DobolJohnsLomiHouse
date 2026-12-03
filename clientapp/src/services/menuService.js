import { apiGet } from './api';

export async function getAvailableMenuItems() {
  return await apiGet('/api/MenuItems/available');
}
