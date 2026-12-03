import { getOrderByNumber } from "../services/orderTrackingService";
import OrderStatus from "./OrderStatus";
import { useEffect, useState } from "react";
function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedOrderNumber = orderNumber.trim();

    if (!trimmedOrderNumber) {
      setError("Please enter your order number.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);

      const result = await getOrderByNumber(trimmedOrderNumber);

      setOrder(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!order?.orderNumber) {
      return;
    }

    let isActive = true;

    async function refreshOrder() {
      try {
        const updatedOrder = await getOrderByNumber(order.orderNumber);

        if (isActive) {
          setOrder(updatedOrder);
          setError("");
        }
      } catch (err) {
        if (isActive) {
          setError("Unable to refresh order status. Retrying...");
        }
      }
    }

    const intervalId = setInterval(refreshOrder, 10000);

    return () => {
      isActive = false;
      clearInterval(intervalId);
    };
  }, [order?.orderNumber]);

  function getOrderTypeName(orderType) {
    switch (orderType) {
      case 1:
        return "Dine In";
      case 2:
        return "Pickup";
      case 3:
        return "Delivery";
      default:
        return "Unknown";
    }
  }

  return (
    <section className="order-tracking">
      <h2>Track Your Order</h2>

      <p>Enter your order number to check your order status.</p>

      <form className="order-tracking-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder="Enter your order number"
          aria-label="Order number"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Track Order"}
        </button>
      </form>

      {error && <p className="order-tracking-error">{error}</p>}

      {order && (
        <div className="order-tracking-result">
          <h3>Order Details</h3>
          <p className="order-tracking-refresh">
            <span className="refresh-indicator"></span>
            Order status updates automatically every 10 seconds.
          </p>

          <p>
            <strong>Order Number:</strong> {order.orderNumber}
          </p>

          <p>
            <strong>Customer:</strong> {order.customerName}
          </p>

          <p>
            <strong>Order Type:</strong> {getOrderTypeName(order.orderType)}
          </p>

          <p>
            <strong>Subtotal:</strong> ₱{order.subtotal.toFixed(2)}
          </p>

          <p>
            <strong>Delivery Fee:</strong> ₱{order.deliveryFee.toFixed(2)}
          </p>

          <p>
            <strong>Total:</strong> ₱{order.totalAmount.toFixed(2)}
          </p>
          <OrderStatus order={order} />
        </div>
      )}
    </section>
  );
}

export default OrderTracking;
