import { apiGet } from './api';

export async function getCategories() {
  return await apiGet('/api/Categories');
}
