import { apiGet, apiPost } from './api';

export async function createPayment(payment) {
  return await apiPost('/api/Payments', payment);
}