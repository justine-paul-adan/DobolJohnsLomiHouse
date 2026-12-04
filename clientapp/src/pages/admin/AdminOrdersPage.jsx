
import { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setErrorMessage("");
      const data = await getAllOrders();
      setOrders(data);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load orders.");
    } finally {
      setIsLoading(false);
    }
  }

  function formatOrderType(orderType) {
    const types = {
      1: "Dine-in",
      2: "Pickup",
      3: "Delivery",
      DineIn: "Dine-in",
      Pickup: "Pickup",
      Delivery: "Delivery",
    };

    return types[orderType] || orderType || "Unknown";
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

    return statuses[status] || status || "Unknown";
  }

  const filteredOrders = useMemo(() => {
    return [...orders]
      .filter((order) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
          order.orderNumber?.toLowerCase().includes(search) ||
          order.customerName?.toLowerCase().includes(search) ||
          order.customerPhone?.toLowerCase().includes(search);

        const matchesStatus =
          statusFilter === "All" ||
          formatStatus(order.status) === statusFilter;

        const matchesType =
          typeFilter === "All" ||
          formatOrderType(order.orderType) === typeFilter;

        return matchesSearch && matchesStatus && matchesType;
      })
      .sort(
        (a, b) =>
          new Date(b.createdDate).getTime() -
          new Date(a.createdDate).getTime()
      );
  }, [orders, searchTerm, statusFilter, typeFilter]);

  async function handleStatusUpdate(orderId, status) {
    try {
      setErrorMessage("");
      setSuccessMessage("");
      setUpdatingOrderId(orderId);

      await updateOrderStatus(orderId, status);
      await loadOrders();

      setSuccessMessage("Order status updated successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Unable to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function toggleOrderDetails(orderId) {
    setSelectedOrderId((currentId) =>
      currentId === orderId ? null : orderId
    );
  }

  return (
    <div className="page-container">
      <PageHeader
        title="Order Management"
        description="View, monitor, and manage all customer and walk-in orders."
      />

      <div className="admin-orders-filters card">
        <div>
          <label htmlFor="order-search">Search Orders</label>
          <input
            id="order-search"
            type="text"
            className="form-control"
            placeholder="Search order number, customer, or phone..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="order-status-filter">Order Status</label>
          <select
            id="order-status-filter"
            className="form-control"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Preparing">Preparing</option>
            <option value="Ready">Ready</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label htmlFor="order-type-filter">Order Type</label>
          <select
            id="order-type-filter"
            className="form-control"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Dine-in">Dine-in</option>
            <option value="Pickup">Pickup</option>
            <option value="Delivery">Delivery</option>
          </select>
        </div>
      </div>

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {isLoading && <p>Loading orders...</p>}

      {!isLoading && filteredOrders.length === 0 && (
        <div className="card">
          <h2>No Orders Found</h2>
          <p>No orders match your current search or filters.</p>
        </div>
      )}

      {!isLoading && filteredOrders.length > 0 && (
        <>
          <p className="admin-orders-count">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>

          <div className="my-orders-list">
            {filteredOrders.map((order) => {
              const currentStatus = formatStatus(order.status);
              const isExpanded = selectedOrderId === order.orderId;

              return (
                <div className="card order-card" key={order.orderId}>
                  <div className="order-card-header">
                    <div>
                      <h2>{order.orderNumber}</h2>
                      <p>Customer: {order.customerName}</p>
                      <p>{order.customerPhone}</p>
                    </div>

                    <span className="order-status">
                      {currentStatus}
                    </span>
                  </div>

                  <div className="order-card-info">
                    <div>
                      <span>Order Type</span>
                      <strong>{formatOrderType(order.orderType)}</strong>
                    </div>

                    <div>
                      <span>Total Amount</span>
                      <strong>
                        ₱{Number(order.totalAmount).toFixed(2)}
                      </strong>
                    </div>

                    <div>
                      <span>Order Date</span>
                      <strong>
                        {new Date(order.createdDate).toLocaleString("en-PH")}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-order-actions">
                    <button
                      type="button"
                      className="accent-button"
                      onClick={() => toggleOrderDetails(order.orderId)}
                    >
                      {isExpanded ? "Hide Details" : "View Details"}
                    </button>

                    <div className="admin-order-status-control">
                      <label htmlFor={`admin-status-${order.orderId}`}>
                        Update Status
                      </label>

                      <select
                        id={`admin-status-${order.orderId}`}
                        className="form-control"
                        value={currentStatus}
                        disabled={
                          updatingOrderId === order.orderId ||
                          currentStatus === "Cancelled"
                        }
                        onChange={(event) =>
                          handleStatusUpdate(
                            order.orderId,
                            event.target.value
                          )
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Ready">Ready</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  {updatingOrderId === order.orderId && (
                    <p>Updating order status...</p>
                  )}

                  {isExpanded && (
                    <div className="admin-order-details">
                      <h3>Customer Information</h3>
                      <p><strong>Name:</strong> {order.customerName}</p>
                      <p><strong>Phone:</strong> {order.customerPhone}</p>

                      {order.customerAddress && (
                        <p>
                          <strong>Address:</strong> {order.customerAddress}
                        </p>
                      )}

                      {order.notes && (
                        <p><strong>Notes:</strong> {order.notes}</p>
                      )}

                      <h3>Ordered Items</h3>

                      <div className="admin-order-items">
                        {order.items?.map((item) => (
                          <div
                            className="admin-order-item"
                            key={item.orderItemId}
                          >
                            <div>
                              <strong>{item.itemName}</strong>
                              <span>
                                {item.quantity} × ₱
                                {Number(item.unitPrice).toFixed(2)}
                              </span>
                            </div>

                            <strong>
                              ₱{Number(item.subtotal).toFixed(2)}
                            </strong>
                          </div>
                        ))}
                      </div>

                      <div className="admin-order-totals">
                        <p>
                          <span>Subtotal</span>
                          <strong>
                            ₱{Number(order.subtotal).toFixed(2)}
                          </strong>
                        </p>

                        <p>
                          <span>Delivery Fee</span>
                          <strong>
                            ₱{Number(order.deliveryFee).toFixed(2)}
                          </strong>
                        </p>

                        <p className="admin-order-grand-total">
                          <span>Total Amount</span>
                          <strong>
                            ₱{Number(order.totalAmount).toFixed(2)}
                          </strong>
                        </p>
                      </div>

                      <p className="admin-order-date">
                        <strong>Last Updated:</strong>{" "}
                        {order.updatedDate
                          ? new Date(order.updatedDate).toLocaleString("en-PH")
                          : "Not updated"}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default AdminOrdersPage;
