import { apiGet, apiPost, apiPatch } from './api';

export async function createPayment(payment) {
  return await apiPost('/api/Payments', payment);
}

export async function getAllPayments() {
  return await apiGet('/api/Payments');
}

export async function getPaymentById(paymentId) {
  return await apiGet(`/api/Payments/${paymentId}`);
}

export async function updatePaymentStatus(paymentId, status) {
  return await apiPatch(`/api/Payments/${paymentId}/status`, {
    status: Number(status),
  });
}