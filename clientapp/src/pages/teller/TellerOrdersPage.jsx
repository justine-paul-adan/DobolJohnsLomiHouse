import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";

function TellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getAllOrders();
        setOrders(data);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load orders.");
      } finally {
        setIsLoading(false);
      }
    }

    loadOrders();
  }, []);

  async function handleStatusUpdate(orderId, status) {
    try {
      await updateOrderStatus(orderId, status);

      const updatedOrders = await getAllOrders();
      setOrders(updatedOrders);
    } catch (error) {
      setErrorMessage(error.message || "Unable to update order status.");
    }
  }

  function formatOrderType(orderType) {
    const orderTypes = {
      1: "Dine-in",
      2: "Pickup",
      3: "Delivery",
    };

    if (typeof orderType === "number") {
      return orderTypes[orderType] || "Unknown";
    }

    return (
      {
        DineIn: "Dine-in",
        Pickup: "Pickup",
        Delivery: "Delivery",
      }[orderType] ||
      orderType ||
      "Unknown"
    );
  }

  function formatStatus(status) {
    const statuses = {
      1: "Pending",
      2: "Confirmed",
      3: "Preparing",
      4: "Ready",
      5: "Completed",
      6: "Cancelled",
    };

    if (typeof status === "number") {
      return statuses[status] || "Unknown";
    }

    return status || "Unknown";
  }

  return (
    <div className="page-container">
      <PageHeader
        title="Manage Orders"
        description="View and manage online and walk-in customer orders."
      />

      {isLoading && <p>Loading orders...</p>}

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {!isLoading && !errorMessage && orders.length === 0 && (
        <div className="card">
          <h2>No Orders Found</h2>
          <p>Customer orders will appear here.</p>
        </div>
      )}

      {!isLoading && !errorMessage && orders.length > 0 && (
        <div className="my-orders-list">
          {orders.map((order) => (
            <div className="card order-card" key={order.orderId}>
              <div className="order-card-header">
                <div>
                  <h2>{order.orderNumber}</h2>
                  <p>Customer: {order.customerName}</p>
                </div>

                <span className="order-status">
                  {formatStatus(order.status)}
                </span>
              </div>

              <div className="order-card-info">
                <div>
                  <span>Order Type</span>
                  <strong>{formatOrderType(order.orderType)}</strong>{" "}
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong>₱{Number(order.totalAmount).toFixed(2)}</strong>
                </div>

                <div>
                  <span>Order Date</span>
                  <strong>
                    {new Date(order.createdDate).toLocaleString("en-PH")}
                  </strong>
                </div>
              </div>

              <label htmlFor={`status-${order.orderId}`}>
                Update Order Status
              </label>

              <select
                id={`status-${order.orderId}`}
                className="form-control"
                value={
                  typeof order.status === "number"
                    ? [
                        "",
                        "Pending",
                        "Confirmed",
                        "Preparing",
                        "Ready",
                        "Completed",
                        "Cancelled",
                      ][order.status]
                    : order.status
                }
                onChange={(event) =>
                  handleStatusUpdate(order.orderId, event.target.value)
                }
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Preparing">Preparing</option>
                <option value="Ready">Ready</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TellerOrdersPage;
