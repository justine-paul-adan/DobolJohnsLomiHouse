import { apiGet, apiPost } from './api';

export async function createOrder(order) {
  return await apiPost('/api/Orders', order);
}