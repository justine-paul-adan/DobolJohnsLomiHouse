import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Eye,
  X,
  Save,
  CalendarDays,
  Clock,
  CheckCircle,
  CircleX,
  RotateCcw,
  Banknote,
  Smartphone,
  Building2,
  Receipt,
  FileText,
  Hash,
} from "lucide-react";

import { apiGet, apiPatch } from "../../services/api";

const PAYMENT_STATUSES = [
  { value: 1, label: "Pending" },
  { value: 2, label: "Paid" },
  { value: 3, label: "Failed" },
  { value: 4, label: "Refunded" },
];

const PAYMENT_METHODS = [
  { value: 1, label: "Cash" },
  { value: 2, label: "GCash" },
  { value: 3, label: "Bank Transfer" },
];

function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedMethod, setSelectedMethod] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [viewingPayment, setViewingPayment] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [newStatus, setNewStatus] = useState("");

  // =========================================
  // LOAD PAYMENTS
  // =========================================

  async function loadPayments() {
    try {
      setLoading(true);
      setError("");

      const response = await apiGet("/api/Payments");

      setPayments(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(err.message || "Unable to load payments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  // =========================================
  // ENUM HELPERS
  // =========================================

  function formatStatus(status) {
    const statusNames = {
      1: "Pending",
      2: "Paid",
      3: "Failed",
      4: "Refunded",
    };

    if (typeof status === "number") {
      return statusNames[status] || "Unknown";
    }

    return String(status || "Unknown");
  }

  function getStatusValue(status) {
    if (typeof status === "number") return status;

    const statusValues = {
      Pending: 1,
      Paid: 2,
      Failed: 3,
      Refunded: 4,
    };

    return statusValues[status] || 0;
  }

  function formatMethod(method) {
    const methods = {
      1: "Cash",
      2: "GCash",
      3: "Bank Transfer",
    };

    if (typeof method === "number") {
      return methods[method] || "Unknown";
    }

    return String(method || "Unknown");
  }

  function getMethodIcon(method) {
    switch (formatMethod(method)) {
      case "Cash":
        return <Banknote size={15} />;
      case "GCash":
        return <Smartphone size={15} />;
      case "Bank Transfer":
        return <Building2 size={15} />;
      default:
        return <CreditCard size={15} />;
    }
  }

  function getStatusIcon(status) {
    switch (formatStatus(status)) {
      case "Pending":
        return <Clock size={14} />;
      case "Paid":
        return <CheckCircle size={14} />;
      case "Failed":
        return <CircleX size={14} />;
      case "Refunded":
        return <RotateCcw size={14} />;
      default:
        return <CreditCard size={14} />;
    }
  }

  function getStatusClass(status) {
    return formatStatus(status).toLowerCase();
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
  // FILTER AND SORT PAYMENTS
  // =========================================

  const filteredPayments = useMemo(() => {
    return payments
      .filter((payment) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
          String(payment.orderNumber || "")
            .toLowerCase()
            .includes(search) ||
          String(payment.referenceNumber || "")
            .toLowerCase()
            .includes(search) ||
          String(payment.paymentId || "").includes(search);

        const matchesStatus =
          selectedStatus === "All" ||
          getStatusValue(payment.status) === Number(selectedStatus);

        const matchesMethod =
          selectedMethod === "All" ||
          Number(payment.method) === Number(selectedMethod);

        return matchesSearch && matchesStatus && matchesMethod;
      })
      .sort(
        (a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime(),
      );
  }, [payments, searchTerm, selectedStatus, selectedMethod]);

  // =========================================
  // SUMMARY COUNTS
  // =========================================

  const totalPayments = payments.length;

  const pendingPayments = payments.filter(
    (payment) => getStatusValue(payment.status) === 1,
  ).length;

  const paidPayments = payments.filter(
    (payment) => getStatusValue(payment.status) === 2,
  ).length;

  const failedPayments = payments.filter(
    (payment) => getStatusValue(payment.status) === 3,
  ).length;

  // =========================================
  // VIEW PAYMENT
  // =========================================

  function handleViewPayment(payment) {
    setViewingPayment(payment);
  }

  function closeViewModal() {
    setViewingPayment(null);
  }

  // =========================================
  // EDIT PAYMENT STATUS
  // =========================================

  function handleEditPayment(payment) {
    setError("");
    setSuccess("");

    setEditingPayment(payment);
    setNewStatus(String(getStatusValue(payment.status)));
  }

  function closeEditModal() {
    if (saving) return;

    setEditingPayment(null);
    setNewStatus("");
  }

  // =========================================
  // SAVE PAYMENT STATUS
  // =========================================

  async function handleSaveStatus(event) {
    event.preventDefault();

    if (!editingPayment || saving) return;

    if (Number(newStatus) === getStatusValue(editingPayment.status)) {
      closeEditModal();
      return;
    }

    try {
      setSaving(true);
      setError("");

      await apiPatch(`/api/Payments/${editingPayment.paymentId}/status`, {
        status: Number(newStatus),
      });

      const updatedStatus = Number(newStatus);

      setSuccess(
        `Payment #${editingPayment.paymentId} updated to ${formatStatus(
          updatedStatus,
        )}.`,
      );

      setEditingPayment(null);
      setNewStatus("");

      await loadPayments();

      if (viewingPayment?.paymentId === editingPayment.paymentId) {
        setViewingPayment({
          ...viewingPayment,
          status: updatedStatus,
        });
      }
    } catch (err) {
      setError(err.message || "Unable to update payment status.");
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="admin-menu-page admin-payments-page">
      {/* PAGE HEADING */}
      <div className="admin-menu-page-header">
        <div>
          <h1 className="admin-menu-page-title">
            <CreditCard size={27} />
            Payment Monitoring
          </h1>

          <p className="admin-menu-page-subtitle">
            Monitor customer payments and manage payment statuses.
          </p>
        </div>
      </div>

      {/* ALERTS */}
      {error && !editingPayment && (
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
      <div className="admin-payments-summary">
        <div className="admin-payments-summary-card">
          <div className="admin-payments-summary-icon">
            <CreditCard size={21} />
          </div>

          <div>
            <span>Total Payments</span>
            <strong>{totalPayments}</strong>
          </div>
        </div>

        <div className="admin-payments-summary-card">
          <div className="admin-payments-summary-icon pending">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{pendingPayments}</strong>
          </div>
        </div>

        <div className="admin-payments-summary-card">
          <div className="admin-payments-summary-icon paid">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Paid</span>
            <strong>{paidPayments}</strong>
          </div>
        </div>

        <div className="admin-payments-summary-card">
          <div className="admin-payments-summary-icon failed">
            <CircleX size={21} />
          </div>

          <div>
            <span>Failed</span>
            <strong>{failedPayments}</strong>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="admin-payments-toolbar">
        <div className="admin-menu-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order number, reference, or payment ID..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          className="admin-payments-filter"
          value={selectedStatus}
          onChange={(event) => setSelectedStatus(event.target.value)}
        >
          <option value="All">All Statuses</option>

          {PAYMENT_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <select
          className="admin-payments-filter"
          value={selectedMethod}
          onChange={(event) => setSelectedMethod(event.target.value)}
        >
          <option value="All">All Methods</option>

          {PAYMENT_METHODS.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="admin-payments-refresh-button"
          onClick={loadPayments}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* PAYMENT TABLE */}
      {loading ? (
        <div className="admin-menu-state">
          <LoaderCircle className="admin-payments-spinner" size={30} />
          <p>Loading payments...</p>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="admin-menu-state">
          <CreditCard size={35} />
          <h3>No payments found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="admin-payments-table-wrapper">
          <table className="admin-payments-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Order Number</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Reference Number</th>
                <th>Status</th>
                <th>Date Recorded</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.paymentId}>
                  <td>
                    <strong className="admin-payments-id">
                      #{payment.paymentId}
                    </strong>
                  </td>

                  <td>
                    <strong className="admin-payments-order-number">
                      {payment.orderNumber}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`admin-payments-method ${formatMethod(
                        payment.method,
                      )
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {getMethodIcon(payment.method)}
                      {formatMethod(payment.method)}
                    </span>
                  </td>

                  <td>
                    <strong className="admin-payments-amount">
                      {formatCurrency(payment.amount)}
                    </strong>
                  </td>

                  <td>
                    <span className="admin-payments-reference">
                      {payment.referenceNumber || "—"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-payments-status ${getStatusClass(payment.status)}`}
                    >
                      {getStatusIcon(payment.status)}
                      {formatStatus(payment.status)}
                    </span>
                  </td>

                  <td>
                    <span className="admin-payments-date">
                      <CalendarDays size={14} />
                      {formatDate(payment.createdDate)}
                    </span>
                  </td>

                  <td>
                    <div className="admin-payments-actions">
                      <button
                        type="button"
                        className="admin-payments-view-button"
                        title="View Payment Details"
                        onClick={() => handleViewPayment(payment)}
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

      <div className="admin-payments-results">
        Showing {filteredPayments.length} of {payments.length} payments
      </div>

      {/* =====================================
          PAYMENT DETAILS MODAL
      ===================================== */}

      {viewingPayment && (
        <div
          className="admin-menu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeViewModal();
            }
          }}
        >
          <div className="admin-menu-modal admin-payments-details-modal">
            <div className="admin-menu-modal-header">
              <div>
                <h2>Payment Details</h2>

                <p>Payment #{viewingPayment.paymentId}</p>
              </div>

              <button type="button" onClick={closeViewModal}>
                <X size={18} />
              </button>
            </div>

            <div className="admin-menu-modal-body">
              {/* PAYMENT INFORMATION */}
              <div className="admin-payments-details-section">
                <h3>
                  <Receipt size={17} />
                  Payment Information
                </h3>

                <div className="admin-payments-detail-grid">
                  <div>
                    <span>Payment ID</span>
                    <strong>#{viewingPayment.paymentId}</strong>
                  </div>

                  <div>
                    <span>Order Number</span>
                    <strong>{viewingPayment.orderNumber}</strong>
                  </div>

                  <div>
                    <span>Order ID</span>
                    <strong>#{viewingPayment.orderId}</strong>
                  </div>

                  <div>
                    <span>Payment Method</span>
                    <strong>{formatMethod(viewingPayment.method)}</strong>
                  </div>

                  <div>
                    <span>Reference Number</span>
                    <strong>
                      {viewingPayment.referenceNumber || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Date Recorded</span>
                    <strong>{formatDate(viewingPayment.createdDate)}</strong>
                  </div>

                  <div>
                    <span>Paid Date</span>
                    <strong>{formatDate(viewingPayment.paidDate)}</strong>
                  </div>
                </div>
              </div>

              {/* PAYMENT AMOUNT */}
              <div className="admin-payments-amount-card">
                <span>Payment Amount</span>

                <strong>{formatCurrency(viewingPayment.amount)}</strong>
              </div>

              {/* CURRENT STATUS */}
              <div className="admin-payments-current-status">
                <span>Current Payment Status</span>

                <span
                  className={`admin-payments-status ${getStatusClass(viewingPayment.status)}`}
                >
                  {getStatusIcon(viewingPayment.status)}
                  {formatStatus(viewingPayment.status)}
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

              <button
                type="button"
                className="admin-primary-button"
                onClick={() => handleEditPayment(viewingPayment)}
                disabled={getStatusValue(viewingPayment.status) === 4}
                title={
                  getStatusValue(viewingPayment.status) === 4
                    ? "This payment has already been refunded."
                    : "Update payment status"
                }
              >
                <Receipt size={15} />
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          UPDATE PAYMENT STATUS MODAL
      ===================================== */}

      {editingPayment && (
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
                <h2>Update Payment Status</h2>

                <p>Payment #{editingPayment.paymentId}</p>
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
                  <label htmlFor="payment-status">Payment Status</label>

                  <select
                    id="payment-status"
                    value={newStatus}
                    onChange={(event) => setNewStatus(event.target.value)}
                    required
                    disabled={saving}
                  >
                    {PAYMENT_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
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
                        className="admin-payments-spinner"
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

export default AdminPaymentsPage;
