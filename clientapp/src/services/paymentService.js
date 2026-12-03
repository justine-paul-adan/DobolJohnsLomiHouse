const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');

export async function createPayment(payment) {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured.');
  }

  const response = await fetch(`${API_BASE_URL}/api/Payments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payment)
  });

  if (!response.ok) {
    let message = `Payment creation failed: ${response.status} ${response.statusText}`;

    try {
      const error = await response.json();

      if (error?.message) {
        message = error.message;
      }
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return await response.json();
}