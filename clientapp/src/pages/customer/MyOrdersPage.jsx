import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getMyOrders, cancelOrder } from "../../services/orderService";

function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [actionMessage, setActionMessage] = useState({
    orderId: null,
    message: "",
    type: "",
  });

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load your orders.");
      } finally {
        setIsLoading(false);
      }
    }

    loadOrders();
  }, []);

  function formatDate(date) {
    return new Date(date).toLocaleString("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function formatStatus(status) {
    if (typeof status === "number") {
      return (
        [
          "Unknown",
          "Pending",
          "Confirmed",
          "Preparing",
          "Ready",
          "Completed",
          "Cancelled",
        ][status] || "Unknown"
      );
    }

    return status;
  }

  function formatOrderType(type) {
    if (typeof type === "number") {
      return (
        {
          1: "Dine-in",
          2: "Pickup",
          3: "Delivery",
        }[type] || "Unknown"
      );
    }

    return type;
  }

  function canCancelOrder(status) {
    const currentStatus = formatStatus(status);

    return ["Pending", "Confirmed"].includes(currentStatus);
  }

  async function handleCancelOrder(orderId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);
      setActionMessage({
        orderId: null,
        message: "",
        type: "",
      });

      await cancelOrder(orderId);

      const updatedOrders = await getMyOrders();
      setOrders(updatedOrders);

      setActionMessage({
        orderId,
        message: "Order cancelled successfully.",
        type: "success",
      });
    } catch (error) {
      setActionMessage({
        orderId,
        message: error.message || "Unable to cancel this order.",
        type: "error",
      });
    } finally {
      setCancellingOrderId(null);
    }
  }

  const sortedOrders = [...orders].sort((a, b) => {
    const statusA = formatStatus(a.status);
    const statusB = formatStatus(b.status);

    const cancelledA = statusA === "Cancelled";
    const cancelledB = statusB === "Cancelled";

    if (cancelledA !== cancelledB) {
      return cancelledA ? 1 : -1;
    }

    return new Date(b.createdDate) - new Date(a.createdDate);
  });

  return (
    <div className="page-container">
      <PageHeader
        title="My Orders"
        description="View your orders and track their progress."
      />

      {isLoading && <p>Loading your orders...</p>}

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {!isLoading && !errorMessage && orders.length === 0 && (
        <div className="card">
          <h2>No Orders Yet</h2>
          <p>Your orders will appear here after you place an order.</p>
        </div>
      )}

      {!isLoading && !errorMessage && sortedOrders.length > 0 && (
        <div className="my-orders-list">
          {sortedOrders.map((order) => (
            <div className="card order-card" key={order.orderId}>
              <div className="order-card-header">
                <div>
                  <h2>{order.orderNumber}</h2>
                  <p>Placed on {formatDate(order.createdDate)}</p>
                </div>

                <span className="order-status">
                  {formatStatus(order.status)}
                </span>
              </div>

              {actionMessage.orderId === order.orderId && (
                <div
                  className={
                    actionMessage.type === "success"
                      ? "success-message"
                      : "error-message"
                  }
                >
                  {actionMessage.message}
                </div>
              )}

              {canCancelOrder(order.status) && (
                <button
                  type="button"
                  className="remove-cart-item"
                  disabled={cancellingOrderId === order.orderId}
                  onClick={() => handleCancelOrder(order.orderId)}
                >
                  {cancellingOrderId === order.orderId
                    ? "Cancelling..."
                    : "Cancel Order"}
                </button>
              )}

              {canCancelOrder(order.status) ? (
                <p className="page-description" style={{ marginTop: "8px" }}>
                  You can cancel this order while it is Pending or Confirmed.
                </p>
              ) : formatStatus(order.status) === "Cancelled" ? (
                <p className="page-description" style={{ marginTop: "8px" }}>
                  This order has been cancelled.
                </p>
              ) : (
                <p className="page-description" style={{ marginTop: "8px" }}>
                  This order can no longer be cancelled because processing has
                  started or it has already been completed.
                </p>
              )}

              <div className="order-card-info">
                <div>
                  <span>Order Type</span>
                  <strong>{formatOrderType(order.orderType)}</strong>
                </div>

                <div>
                  <span>Items</span>
                  <strong>{order.items?.length || 0}</strong>
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong>₱{Number(order.totalAmount).toFixed(2)}</strong>
                </div>
              </div>

              <div className="order-card-items">
                <h3>Ordered Items</h3>

                {order.items?.map((item, index) => (
                  <div className="summary-row" key={item.orderItemId || index}>
                    <span>
                      {item.itemName || item.menuItemName || "Menu Item"}
                      {" × "}
                      {item.quantity}
                    </span>

                    <strong>
                      ₱
                      {Number(
                        item.subtotal ?? item.price * item.quantity,
                      ).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "16px" }}>
                <a
                  href={`/track-order/${encodeURIComponent(order.orderNumber)}`}
                  className="primary-button"
                >
                  Track Order
                </a>
              </div>

              <div className="order-card-total">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>₱{Number(order.subtotal).toFixed(2)}</strong>
                </div>

                <div className="summary-row">
                  <span>Delivery Fee</span>
                  <strong>₱{Number(order.deliveryFee).toFixed(2)}</strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <strong>₱{Number(order.totalAmount).toFixed(2)}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrdersPage;
