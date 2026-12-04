import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import PageHeader from "../../components/common/PageHeader";
import { getOrderByNumber } from "../../services/orderService";

function TrackOrderPage() {
  const { orderNumber } = useParams();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      try {
        const data = await getOrderByNumber(orderNumber);

        if (isMounted) {
          setOrder(data);
          setErrorMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message || "Unable to retrieve your order.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOrder();

    const intervalId = setInterval(loadOrder, 10000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [orderNumber]);

  const statuses = ["Pending", "Confirmed", "Preparing", "Ready", "Completed"];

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

  function formatDate(date) {
    return date
      ? new Date(date).toLocaleString("en-PH", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Not available";
  }

  const currentStatus = order ? formatStatus(order.status) : "";

  const currentIndex = statuses.indexOf(currentStatus);

  return (
    <div className="page-container">
      <PageHeader
        title="Track My Order"
        description={`Order Number: ${orderNumber}`}
      />

      {isLoading && <p>Loading order information...</p>}

      {errorMessage && !isLoading && (
        <div className="error-message">{errorMessage}</div>
      )}

      {order && !isLoading && (
        <div className="card">
          <h2>Order Status</h2>

          <p>
            Current Status: <strong>{currentStatus}</strong>
          </p>

          {currentStatus === "Cancelled" ? (
            <div className="error-message">This order has been cancelled.</div>
          ) : (
            <div>
              {statuses.map((status, index) => (
                <div key={status}>
                  <span>{index <= currentIndex ? "✓" : "○"}</span>{" "}
                  <strong>{status}</strong>
                </div>
              ))}
            </div>
          )}

          <hr />

          <p>
            Order Type: <strong>{formatOrderType(order.orderType)}</strong>
          </p>

          <hr />

          <h3>Ordered Items</h3>

          {order.items?.length > 0 ? (
            order.items.map((item, index) => (
              <div className="summary-row" key={item.orderItemId || index}>
                <span>
                  {item.itemName || item.menuItemName || "Menu Item"}
                  {" × "}
                  {item.quantity}
                </span>

                <strong>
                  ₱
                  {Number(item.subtotal ?? item.price * item.quantity).toFixed(
                    2,
                  )}
                </strong>
              </div>
            ))
          ) : (
            <p>No order items available.</p>
          )}

          <hr />

          <h3>Order Summary</h3>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>₱{Number(order.subtotal).toFixed(2)}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery Fee</span>
            <strong>₱{Number(order.deliveryFee).toFixed(2)}</strong>
          </div>

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>₱{Number(order.totalAmount).toFixed(2)}</strong>
          </div>

          <p>
            Last Updated:{" "}
            <strong>
              {formatDate(order.updatedDate || order.createdDate)}
            </strong>
          </p>

          <p>
            <small>Order information refreshes every 10 seconds.</small>
          </p>
        </div>
      )}
    </div>
  );
}

export default TrackOrderPage;
