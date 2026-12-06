
import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  X,
  Save,
  ClipboardList,
  Clock,
  ChefHat,
  CheckCircle,
} from "lucide-react";

import { apiGet, apiPatch } from "../../services/api";

function TellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingStatus, setEditingStatus] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [orderTypeFilter, setOrderTypeFilter] = useState("all");

  // Load orders
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiGet("/api/Orders");
      const data = Array.isArray(response) ? response : [];

      setOrders(
        data.sort(
          (a, b) =>
            new Date(b.createdDate) - new Date(a.createdDate)
        )
      );
    } catch (err) {
      console.error("Failed to load orders:", err);
      setError("Unable to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Status labels
  const getStatusLabel = (status) => {
    const statuses = {
      1: "Pending",
      2: "Confirmed",
      3: "Preparing",
      4: "Ready",
      5: "Completed",
      6: "Cancelled",
    };

    return statuses[status] || status;
  };

  // Order type labels
  const getOrderTypeLabel = (type) => {
    const types = {
      1: "Dine In",
      2: "Pickup",
      3: "Delivery",
    };

    return types[type] || type;
  };

  // Allowed next status
  const getNextStatusOptions = (status) => {
    const nextStatuses = {
      1: [{ value: 2, label: "Confirmed" }],
      2: [{ value: 3, label: "Preparing" }],
      3: [{ value: 4, label: "Ready" }],
      4: [{ value: 5, label: "Completed" }],
      5: [],
      6: [],
    };

    return nextStatuses[Number(status)] || [];
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-PH", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Currency formatting
  const formatCurrency = (amount) => {
    return `₱${Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Search and filters
  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      order.orderNumber?.toLowerCase().includes(search) ||
      order.customerName?.toLowerCase().includes(search) ||
      order.customerPhone?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      String(order.status) === statusFilter;

    const matchesType =
      orderTypeFilter === "all" ||
      String(order.orderType) === orderTypeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Order summary
  const orderSummary = {
    total: orders.length,

    pending: orders.filter(
      (order) => Number(order.status) === 1
    ).length,

    inProgress: orders.filter((order) =>
      [2, 3, 4].includes(Number(order.status))
    ).length,

    completed: orders.filter(
      (order) => Number(order.status) === 5
    ).length,
  };

  // Open order details
  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setEditingStatus("");
    setStatusMessage("");
  };

  // Update order status
  const handleUpdateStatus = async () => {
    if (!selectedOrder || !editingStatus) return;

    try {
      setSavingStatus(true);
      setStatusMessage("");

      await apiPatch(
        `/api/Orders/${selectedOrder.orderId}/status`,
        editingStatus
      );

      const updatedOrder = {
        ...selectedOrder,
        status: Number(editingStatus),
      };

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.orderId === updatedOrder.orderId
            ? updatedOrder
            : order
        )
      );

      setSelectedOrder(updatedOrder);
      setEditingStatus("");
      setStatusMessage("Order status updated successfully.");
    } catch (err) {
      console.error("Failed to update order status:", err);
      setStatusMessage(
        "Unable to update order status. Please try again."
      );
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <div className="teller-orders-page">

      {/* PAGE HEADER */}
      <div className="teller-orders-heading">
        <div>
          <h1>Order Management</h1>
          <p>
            View and manage online and walk-in customer orders.
          </p>
        </div>

        <button
          type="button"
          className="teller-orders-refresh"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Orders
        </button>
      </div>

      {/* ORDER SUMMARY */}
      <div className="teller-orders-summary">

        <div className="teller-orders-summary-card total">
          <div>
            <span>Total Orders</span>
            <strong>{orderSummary.total}</strong>
          </div>

          <div className="teller-orders-summary-icon">
            <ClipboardList size={23} />
          </div>
        </div>

        <div className="teller-orders-summary-card pending">
          <div>
            <span>Pending Orders</span>
            <strong>{orderSummary.pending}</strong>
          </div>

          <div className="teller-orders-summary-icon">
            <Clock size={23} />
          </div>
        </div>

        <div className="teller-orders-summary-card progress">
          <div>
            <span>In Progress</span>
            <strong>{orderSummary.inProgress}</strong>
          </div>

          <div className="teller-orders-summary-icon">
            <ChefHat size={23} />
          </div>
        </div>

        <div className="teller-orders-summary-card completed">
          <div>
            <span>Completed Orders</span>
            <strong>{orderSummary.completed}</strong>
          </div>

          <div className="teller-orders-summary-icon">
            <CheckCircle size={23} />
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTERS */}
      <div className="teller-orders-toolbar">

        <div className="teller-orders-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order number, customer, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="1">Pending</option>
          <option value="2">Confirmed</option>
          <option value="3">Preparing</option>
          <option value="4">Ready</option>
          <option value="5">Completed</option>
          <option value="6">Cancelled</option>
        </select>

        <select
          value={orderTypeFilter}
          onChange={(e) => setOrderTypeFilter(e.target.value)}
        >
          <option value="all">All Order Types</option>
          <option value="1">Dine In</option>
          <option value="2">Pickup</option>
          <option value="3">Delivery</option>
        </select>

      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="teller-orders-error">
          {error}

          <button type="button" onClick={loadOrders}>
            Try Again
          </button>
        </div>
      )}

      {/* ORDERS TABLE */}
      <div className="teller-orders-table-card">

        <div className="teller-orders-table-header">
          <h2>Customer Orders</h2>
          <span>{filteredOrders.length} orders</span>
        </div>

        {loading ? (
          <div className="teller-orders-message">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="teller-orders-message">
            No orders found.
          </div>
        ) : (
          <div className="teller-orders-table-wrapper">

            <table className="teller-orders-table">

              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Customer</th>
                  <th>Order Type</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Date Ordered</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.orderId}>

                    <td>{order.orderNumber}</td>

                    <td>
                      {order.customerName || "Walk-in Customer"}
                    </td>

                    <td>
                      {getOrderTypeLabel(order.orderType)}
                    </td>

                    <td>
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td>
                      <span
                        className={`teller-order-status status-${order.status}`}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </td>

                    <td>
                      {formatDate(order.createdDate)}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="teller-order-view-button"
                        title="View Order Details"
                        onClick={() => handleViewOrder(order)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="teller-order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            className="teller-order-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="teller-order-modal-header">
              <div>
                <h2>Order Details</h2>
                <p>{selectedOrder.orderNumber}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="teller-order-modal-body">

              {/* STATUS */}
              <div className="teller-order-detail-status">

                <div className="teller-order-current-status">
                  <span>Current Order Status</span>

                  <span
                    className={`teller-order-status status-${selectedOrder.status}`}
                  >
                    {getStatusLabel(selectedOrder.status)}
                  </span>
                </div>

                {getNextStatusOptions(selectedOrder.status).length > 0 && (
                  <div className="teller-order-status-update">

                    <label htmlFor="teller-order-status">
                      Update Status
                    </label>

                    <select
                      id="teller-order-status"
                      value={editingStatus}
                      onChange={(e) => setEditingStatus(e.target.value)}
                    >
                      <option value="">
                        Select Next Status
                      </option>

                      {getNextStatusOptions(selectedOrder.status).map(
                        (status) => (
                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
                          </option>
                        )
                      )}
                    </select>

                    <button
                      type="button"
                      onClick={handleUpdateStatus}
                      disabled={!editingStatus || savingStatus}
                    >
                      <Save size={15} />

                      {savingStatus ? "Saving..." : "Save Status"}
                    </button>

                  </div>
                )}

              </div>

              {/* STATUS MESSAGE */}
              {statusMessage && (
                <div
                  className={`teller-order-status-message ${
                    statusMessage.includes("successfully")
                      ? "success"
                      : "error"
                  }`}
                >
                  {statusMessage}
                </div>
              )}

              {/* CUSTOMER INFORMATION */}
              <div className="teller-order-detail-grid">

                <div>
                  <span>Customer Name</span>
                  <strong>
                    {selectedOrder.customerName || "Walk-in Customer"}
                  </strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>
                    {selectedOrder.customerPhone || "—"}
                  </strong>
                </div>

                <div>
                  <span>Order Type</span>
                  <strong>
                    {getOrderTypeLabel(selectedOrder.orderType)}
                  </strong>
                </div>

                <div>
                  <span>Date Ordered</span>
                  <strong>
                    {formatDate(selectedOrder.createdDate)}
                  </strong>
                </div>

                <div className="full-width">
                  <span>Delivery Address</span>
                  <strong>
                    {selectedOrder.customerAddress || "—"}
                  </strong>
                </div>

              </div>

              {/* ORDERED ITEMS */}
              <div className="teller-order-detail-items">

                <h3>Ordered Items</h3>

                {selectedOrder.items?.length > 0 ? (
                  <div className="teller-order-items-table-wrapper">

                    <table className="teller-order-items-table">

                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Qty</th>
                          <th>Price</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedOrder.items.map((item) => (
                          <tr key={item.orderItemId}>
                            <td>{item.itemName}</td>
                            <td>{item.quantity}</td>
                            <td>{formatCurrency(item.unitPrice)}</td>
                            <td>{formatCurrency(item.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>

                    </table>

                  </div>
                ) : (
                  <div className="teller-orders-message">
                    No order items available.
                  </div>
                )}

              </div>

              {/* ORDER SUMMARY */}
              <div className="teller-order-detail-summary">

                <div>
                  <span>Subtotal</span>
                  <strong>
                    {formatCurrency(selectedOrder.subtotal)}
                  </strong>
                </div>

                <div>
                  <span>Delivery Fee</span>
                  <strong>
                    {formatCurrency(selectedOrder.deliveryFee)}
                  </strong>
                </div>

                <div className="total">
                  <span>Total Amount</span>
                  <strong>
                    {formatCurrency(selectedOrder.totalAmount)}
                  </strong>
                </div>

              </div>

              {/* ORDER NOTES */}
              {selectedOrder.notes && (
                <div className="teller-order-detail-notes">
                  <span>Order Notes</span>
                  <p>{selectedOrder.notes}</p>
                </div>
              )}

            </div>

            {/* MODAL FOOTER */}
            <div className="teller-order-modal-footer">

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default TellerOrdersPage;
