import { apiGet, apiPost } from "./api";

export async function createOrder(order) {
  return await apiPost("/api/Orders", order);
}

export async function getMyOrders() {
  return await apiGet("/api/Orders/my-orders");
}