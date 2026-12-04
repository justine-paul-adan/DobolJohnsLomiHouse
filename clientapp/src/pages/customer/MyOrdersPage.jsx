
import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getMyOrders } from "../../services/orderService";

function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (error) {
        setErrorMessage(
          error.message || "Unable to load your orders."
        );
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
      return [
        "Unknown",
        "Pending",
        "Confirmed",
        "Preparing",
        "Ready",
        "Completed",
        "Cancelled",
      ][status] || "Unknown";
    }

    return status;
  }

  function formatOrderType(type) {
    if (typeof type === "number") {
      return {
        1: "Dine-in",
        2: "Pickup",
        3: "Delivery",
      }[type] || "Unknown";
    }

    return type;
  }

  return (
    <div className="page-container">
      <PageHeader
        title="My Orders"
        description="View your orders and track their progress."
      />

      {isLoading && <p>Loading your orders...</p>}

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {!isLoading && !errorMessage && orders.length === 0 && (
        <div className="card">
          <h2>No Orders Yet</h2>
          <p>Your orders will appear here after you place an order.</p>
        </div>
      )}

      {!isLoading && !errorMessage && orders.length > 0 && (
        <div className="my-orders-list">
          {orders.map((order) => (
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
                  <strong>
                    ₱{Number(order.totalAmount).toFixed(2)}
                  </strong>
                </div>
              </div>

              <div className="order-card-items">
                <h3>Ordered Items</h3>

                {order.items?.map((item, index) => (
                  <div
                    className="summary-row"
                    key={item.orderItemId || index}
                  >
                    <span>
                      {item.itemName || item.menuItemName || "Menu Item"}
                      {" × "}
                      {item.quantity}
                    </span>

                    <strong>
                      ₱{Number(
                        item.subtotal ?? item.price * item.quantity
                      ).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-card-total">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>
                    ₱{Number(order.subtotal).toFixed(2)}
                  </strong>
                </div>

                <div className="summary-row">
                  <span>Delivery Fee</span>
                  <strong>
                    ₱{Number(order.deliveryFee).toFixed(2)}
                  </strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <strong>
                    ₱{Number(order.totalAmount).toFixed(2)}
                  </strong>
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
