const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');

export async function getOrderByNumber(orderNumber) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(
    `${API_BASE_URL}/api/Orders/number/${encodeURIComponent(orderNumber)}`
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Order not found. Please check your order number.');
    }

    throw new Error(
      `Unable to retrieve order: ${response.status} ${response.statusText}`
    );
  }

  return await response.json();
}