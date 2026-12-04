import { apiGet, apiPost } from "./api";

export async function createOrder(order) {
  return await apiPost("/api/Orders", order);
}

export async function getMyOrders() {
  return await apiGet("/api/Orders/my-orders");
}

export async function getOrderByNumber(orderNumber) {
  return await apiGet(
    `/api/Orders/number/${encodeURIComponent(orderNumber)}`
  );
}

export async function cancelOrder(orderId) {
  return await apiPost(`/api/Orders/${orderId}/cancel`, {});
}