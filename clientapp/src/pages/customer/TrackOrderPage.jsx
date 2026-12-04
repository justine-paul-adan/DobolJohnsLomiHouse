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
          setErrorMessage(
            error.message || "Unable to retrieve your order."
          );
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

  const statuses = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Ready",
    "Completed",
  ];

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
            <div className="error-message">
              This order has been cancelled.
            </div>
          ) : (
            <div>
              {statuses.map((status, index) => (
                <div key={status}>
                  <span>
                    {index <= currentIndex ? "✓" : "○"}
                  </span>
                  {" "}
                  <strong>{status}</strong>
                </div>
              ))}
            </div>
          )}

          <hr />

          <p>
            Order Type: <strong>{order.orderType}</strong>
          </p>

          <p>
            Total Amount:{" "}
            <strong>
              ₱{Number(order.totalAmount).toFixed(2)}
            </strong>
          </p>

          <p>
            Last Updated:{" "}
            <strong>
              {order.updatedDate
                ? new Date(order.updatedDate).toLocaleString("en-PH")
                : new Date(order.createdDate).toLocaleString("en-PH")}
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