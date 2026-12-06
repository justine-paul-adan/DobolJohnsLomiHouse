import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Eye,
  Pencil,
  X,
  Save,
  CalendarDays,
  ShoppingBag,
  Clock,
  CheckCircle,
  ChefHat,
  PackageCheck,
  Ban,
  UserRound,
  Phone,
  MapPin,
  FileText,
  Store,
  Globe,
} from "lucide-react";

import { apiGet, apiPatch } from "../../services/api";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedOrderType, setSelectedOrderType] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [viewingOrder, setViewingOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState("");

  // =========================================
  // LOAD ORDERS
  // =========================================

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await apiGet("/api/Orders");

      setOrders(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  // =========================================
  // STATUS HELPERS
  // =========================================

  function formatStatus(status) {
    const statusNames = {
      1: "Pending",
      2: "Confirmed",
      3: "Preparing",
      4: "Ready",
      5: "Completed",
      6: "Cancelled",
    };

    if (typeof status === "number") {
      return statusNames[status] || "Unknown";
    }

    return String(status || "Unknown");
  }

  function formatOrderType(orderType) {
    const orderTypes = {
      1: "Dine-In",
      2: "Pickup",
      3: "Delivery",
    };

    if (typeof orderType === "number") {
      return orderTypes[orderType] || "Unknown";
    }

    return String(orderType || "Unknown");
  }

  function getStatusClass(status) {
    return formatStatus(status).toLowerCase();
  }

  function getStatusIcon(status) {
    switch (formatStatus(status)) {
      case "Pending":
        return <Clock size={14} />;
      case "Confirmed":
        return <CheckCircle size={14} />;
      case "Preparing":
        return <ChefHat size={14} />;
      case "Ready":
        return <PackageCheck size={14} />;
      case "Completed":
        return <CheckCircle size={14} />;
      case "Cancelled":
        return <Ban size={14} />;
      default:
        return <ClipboardList size={14} />;
    }
  }

  // =========================================
  // FORMAT HELPERS
  // =========================================

  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(Number(amount || 0));
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-PH", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  // =========================================
  // FILTER ORDERS
  // =========================================

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => {
        const matchesSearch =
          (order.orderNumber || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (order.customerName || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (order.customerPhone || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
          selectedStatus === "All" ||
          formatStatus(order.status) === selectedStatus;

        const matchesOrderType =
          selectedOrderType === "All" ||
          formatOrderType(order.orderType) === selectedOrderType;

        return matchesSearch && matchesStatus && matchesOrderType;
      })
      .sort(
        (a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime(),
      );
  }, [orders, searchTerm, selectedStatus, selectedOrderType]);

  // =========================================
  // SUMMARY COUNTS
  // =========================================

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => formatStatus(order.status) === "Pending",
  ).length;

  const preparingOrders = orders.filter(
    (order) => formatStatus(order.status) === "Preparing",
  ).length;

  const completedOrders = orders.filter(
    (order) => formatStatus(order.status) === "Completed",
  ).length;

  // =========================================
  // VIEW ORDER
  // =========================================

  function handleViewOrder(order) {
    setViewingOrder(order);
  }

  function closeViewModal() {
    setViewingOrder(null);
  }

  // =========================================
  // EDIT ORDER STATUS
  // =========================================

  function handleEditOrder(order) {
    setError("");
    setSuccess("");

    setEditingOrder(order);
    setNewStatus(formatStatus(order.status));
  }

  function closeEditModal() {
    if (saving) return;

    setEditingOrder(null);
    setNewStatus("");
  }

  // =========================================
  // SAVE ORDER STATUS
  // =========================================

  async function handleSaveStatus(event) {
    event.preventDefault();

    if (!editingOrder || saving) return;

    const currentStatus = formatStatus(editingOrder.status);

    if (newStatus === currentStatus) {
      closeEditModal();
      return;
    }

    try {
      setSaving(true);
      setError("");

      await apiPatch(`/api/Orders/${editingOrder.orderId}/status`, newStatus);

      setSuccess(`Order ${editingOrder.orderNumber} updated to ${newStatus}.`);

      setEditingOrder(null);
      setNewStatus("");

      await loadOrders();
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="admin-menu-page admin-orders-page">
      {/* PAGE HEADING */}
      <div className="admin-menu-page-header">
        <div>
          <h1 className="admin-menu-page-title">
            <ClipboardList size={27} />
            Order Monitoring
          </h1>

          <p className="admin-menu-page-subtitle">
            Monitor customer orders and manage their order status.
          </p>
        </div>
      </div>

      {/* ALERT MESSAGES */}
      {error && !editingOrder && (
        <div className="admin-menu-alert error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="admin-menu-alert success">
          <CheckCircle size={17} />
          {success}

          <button type="button" onClick={() => setSuccess("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="admin-orders-summary">
        <div className="admin-orders-summary-card">
          <div className="admin-orders-summary-icon">
            <ShoppingBag size={21} />
          </div>

          <div>
            <span>Total Orders</span>
            <strong>{totalOrders}</strong>
          </div>
        </div>

        <div className="admin-orders-summary-card">
          <div className="admin-orders-summary-icon pending">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{pendingOrders}</strong>
          </div>
        </div>

        <div className="admin-orders-summary-card">
          <div className="admin-orders-summary-icon preparing">
            <ChefHat size={21} />
          </div>

          <div>
            <span>Preparing</span>
            <strong>{preparingOrders}</strong>
          </div>
        </div>

        <div className="admin-orders-summary-card">
          <div className="admin-orders-summary-icon completed">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Completed</span>
            <strong>{completedOrders}</strong>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="admin-orders-toolbar">
        <div className="admin-menu-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order number, customer, or phone..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          className="admin-orders-filter"
          value={selectedStatus}
          onChange={(event) => setSelectedStatus(event.target.value)}
        >
          <option value="All">All Statuses</option>

          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          className="admin-orders-filter"
          value={selectedOrderType}
          onChange={(event) => setSelectedOrderType(event.target.value)}
        >
          <option value="Dine-In">Dine-In</option>
          <option value="Pickup">Pickup</option>
          <option value="Delivery">Delivery</option>
        </select>

        <button
          type="button"
          className="admin-orders-refresh-button"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ORDER TABLE */}
      {loading ? (
        <div className="admin-menu-state">
          <LoaderCircle className="admin-orders-spinner" size={30} />
          <p>Loading orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="admin-menu-state">
          <ClipboardList size={35} />
          <h3>No orders found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="admin-orders-table-wrapper">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Order Type</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Date Ordered</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.orderId}>
                  <td>
                    <strong className="admin-orders-number">
                      {order.orderNumber}
                    </strong>
                  </td>

                  <td>
                    <div className="admin-orders-customer">
                      <strong>{order.customerName}</strong>
                      <span>{order.customerPhone || "—"}</span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`admin-orders-type ${formatOrderType(order.orderType).toLowerCase()}`}
                    >
                      {formatOrderType(order.orderType) === "Delivery" ? (
                        <Globe size={13} />
                      ) : formatOrderType(order.orderType) === "Pickup" ? (
                        <ShoppingBag size={13} />
                      ) : (
                        <Store size={13} />
                      )}
                      {formatOrderType(order.orderType)}
                    </span>
                  </td>

                  <td>
                    <strong className="admin-orders-amount">
                      {formatCurrency(order.totalAmount)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`admin-orders-status ${getStatusClass(order.status)}`}
                    >
                      {getStatusIcon(order.status)}
                      {formatStatus(order.status)}
                    </span>
                  </td>

                  <td>
                    <span className="admin-orders-date">
                      <CalendarDays size={14} />
                      {formatDate(order.createdDate)}
                    </span>
                  </td>

                  <td>
                    <div className="admin-orders-actions">
                      <button
                        type="button"
                        className="admin-orders-view-button"
                        title="View Order Details"
                        onClick={() => handleViewOrder(order)}
                      >
                        <Eye size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-orders-results">
        Showing {filteredOrders.length} of {orders.length} orders
      </div>

      {/* =====================================
          VIEW ORDER DETAILS MODAL
      ===================================== */}

      {viewingOrder && (
        <div
          className="admin-menu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeViewModal();
            }
          }}
        >
          <div className="admin-menu-modal admin-orders-details-modal">
            <div className="admin-menu-modal-header">
              <div>
                <h2>Order Details</h2>

                <p>Order #{viewingOrder.orderNumber}</p>
              </div>

              <button type="button" onClick={closeViewModal}>
                <X size={18} />
              </button>
            </div>

            <div className="admin-menu-modal-body">
              {/* CUSTOMER INFORMATION */}
              <div className="admin-orders-details-section">
                <h3>
                  <UserRound size={17} />
                  Customer Information
                </h3>

                <div className="admin-orders-detail-grid">
                  <div>
                    <span>Customer Name</span>
                    <strong>{viewingOrder.customerName}</strong>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong>{viewingOrder.customerPhone || "—"}</strong>
                  </div>

                  <div className="full-width">
                    <span>Delivery Address</span>
                    <strong>
                      {viewingOrder.customerAddress || "Not applicable"}
                    </strong>
                  </div>

                  <div>
                    <span>Order Type</span>
                    <strong>{formatOrderType(viewingOrder.orderType)}</strong>
                  </div>

                  <div>
                    <span>Date Ordered</span>
                    <strong>{formatDate(viewingOrder.createdDate)}</strong>
                  </div>
                </div>
              </div>

              {/* ORDER ITEMS */}
              <div className="admin-orders-details-section">
                <h3>
                  <ShoppingBag size={17} />
                  Ordered Items
                </h3>

                <div className="admin-orders-items-table-wrapper">
                  <table className="admin-orders-items-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(viewingOrder.items || []).map((item) => (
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
              </div>

              {/* ORDER SUMMARY */}
              <div className="admin-orders-details-section">
                <h3>
                  <FileText size={17} />
                  Order Summary
                </h3>

                <div className="admin-orders-total-row">
                  <span>Subtotal</span>
                  <strong>{formatCurrency(viewingOrder.subtotal)}</strong>
                </div>

                <div className="admin-orders-total-row">
                  <span>Delivery Fee</span>
                  <strong>{formatCurrency(viewingOrder.deliveryFee)}</strong>
                </div>

                <div className="admin-orders-total-row grand-total">
                  <span>Total Amount</span>
                  <strong>{formatCurrency(viewingOrder.totalAmount)}</strong>
                </div>
              </div>

              {/* NOTES */}
              {viewingOrder.notes && (
                <div className="admin-orders-notes">
                  <strong>Order Notes</strong>
                  <p>{viewingOrder.notes}</p>
                </div>
              )}

              {/* CURRENT STATUS */}
              <div className="admin-orders-current-status">
                <span>Current Order Status</span>

                <span
                  className={`admin-orders-status ${getStatusClass(viewingOrder.status)}`}
                >
                  {getStatusIcon(viewingOrder.status)}
                  {formatStatus(viewingOrder.status)}
                </span>
              </div>
            </div>

            <div className="admin-menu-modal-actions">
              <button
                type="button"
                className="admin-menu-cancel-button"
                onClick={closeViewModal}
              >
                Close
              </button>

              {formatStatus(viewingOrder.status) !== "Completed" &&
                formatStatus(viewingOrder.status) !== "Cancelled" && (
                  <button
                    type="button"
                    className="admin-primary-button"
                    onClick={() => {
                      closeViewModal();
                      handleEditOrder(viewingOrder);
                    }}
                  >
                    <Pencil size={15} />
                    Update Status
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          UPDATE ORDER STATUS MODAL
      ===================================== */}

      {editingOrder && (
        <div
          className="admin-menu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditModal();
            }
          }}
        >
          <div className="admin-menu-modal">
            <div className="admin-menu-modal-header">
              <div>
                <h2>Update Order Status</h2>

                <p>Order #{editingOrder.orderNumber}</p>
              </div>

              <button type="button" onClick={closeEditModal} disabled={saving}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveStatus}>
              <div className="admin-menu-modal-body">
                {error && (
                  <div className="admin-menu-alert error">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <div className="admin-menu-form-field">
                  <label htmlFor="order-status">Order Status</label>

                  <select
                    id="order-status"
                    value={newStatus}
                    onChange={(event) => setNewStatus(event.target.value)}
                    required
                    disabled={saving}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-menu-modal-actions">
                <button
                  type="button"
                  className="admin-menu-cancel-button"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle
                        size={15}
                        className="admin-orders-spinner"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={15} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrdersPage;
