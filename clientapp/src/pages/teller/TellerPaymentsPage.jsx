import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Eye,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  Wallet,
  X,
  Save,
  Receipt,
  UserRound,
  Phone,
  MapPin,
  ShoppingBag,
  Plus,
} from "lucide-react";

import { apiGet, apiPost, apiPatch } from "../../services/api";

function TellerPaymentsPage() {
  const location = useLocation();
  const newOrder = location.state?.newOrder || null;

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [editingStatus, setEditingStatus] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  // New order payment
  const [orderPayment, setOrderPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("1");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [checkingOrderPayment, setCheckingOrderPayment] = useState(
    Boolean(newOrder?.orderId),
  );
  const [orderPaymentError, setOrderPaymentError] = useState("");
  const [orderPaymentSuccess, setOrderPaymentSuccess] = useState("");

  const paymentStatuses = {
    1: "Pending",
    2: "Paid",
    3: "Failed",
    4: "Refunded",
  };

  const paymentMethods = {
    1: "Cash",
    2: "GCash",
    3: "Bank Transfer",
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount || 0);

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

  const getStatusName = (status) =>
    paymentStatuses[Number(status)] || "Unknown";

  const getMethodName = (method) => paymentMethods[Number(method)] || "Unknown";

  const getStatusClass = (status) => {
    switch (Number(status)) {
      case 1:
        return "pending";
      case 2:
        return "paid";
      case 3:
        return "failed";
      case 4:
        return "refunded";
      default:
        return "pending";
    }
  };

  const loadPayments = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiGet("/api/Payments");

      const paymentList = Array.isArray(response)
        ? response
        : response?.data || [];

      setPayments(
        [...paymentList].sort(
          (a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0),
        ),
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load payments. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  // Check whether the newly created order already has a payment.
  useEffect(() => {
    let active = true;

    async function checkExistingPayment() {
      if (!newOrder?.orderId) {
        setCheckingOrderPayment(false);
        return;
      }

      try {
        setCheckingOrderPayment(true);

        const existingPayment = await apiGet(
          `/api/Payments/order/${newOrder.orderId}`,
        );

        if (active) {
          setOrderPayment(existingPayment);
        }
      } catch (err) {
        if (!active) return;

        const status = err.response?.status;
        const message = err.response?.data?.message || err.message || "";

        console.error("Existing payment lookup failed:", err);

        if (
          status === 404 ||
          message.toLowerCase().includes("payment not found")
        ) {
          // No existing payment. Allow the teller to create one.
          setOrderPayment(null);
          setOrderPaymentError("");
        } else {
          setOrderPaymentError(
            "Unable to check the existing payment. Please refresh and try again.",
          );
        }
      } finally {
        if (active) {
          setCheckingOrderPayment(false);
        }
      }
    }

    checkExistingPayment();

    return () => {
      active = false;
    };
  }, [newOrder?.orderId]);

  const summary = useMemo(() => {
    return {
      total: payments.length,
      pending: payments.filter((p) => Number(p.status) === 1).length,
      paid: payments.filter((p) => Number(p.status) === 2).length,
      failed: payments.filter((p) => Number(p.status) === 3).length,
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        String(payment.paymentId || "")
          .toLowerCase()
          .includes(search) ||
        String(payment.orderNumber || "")
          .toLowerCase()
          .includes(search) ||
        String(payment.referenceNumber || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        Number(payment.status) === Number(statusFilter);

      const matchesMethod =
        methodFilter === "all" ||
        Number(payment.method) === Number(methodFilter);

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, searchTerm, statusFilter, methodFilter]);

  const handleCreatePayment = async () => {
    if (!newOrder?.orderId || orderPayment) return;

    try {
      setCreatingPayment(true);
      setOrderPaymentError("");
      setOrderPaymentSuccess("");

      const payload = {
        orderId: newOrder.orderId,
        method: Number(paymentMethod),
        referenceNumber: referenceNumber.trim() || null,
      };

      const response = await apiPost("/api/Payments", payload);

      setOrderPayment(response);

      setPayments((previous) => {
        const updated = [
          response,
          ...previous.filter(
            (payment) => payment.paymentId !== response.paymentId,
          ),
        ];

        return updated.sort(
          (a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0),
        );
      });

      setOrderPaymentSuccess(
        "Payment record created successfully. The payment is currently Pending.",
      );
      setReferenceNumber("");
    } catch (err) {
      setOrderPaymentError(
        err.response?.data?.message ||
          "Unable to create payment. Please try again.",
      );
    } finally {
      setCreatingPayment(false);
    }
  };

  const openPaymentDetails = (payment) => {
    setSelectedPayment(payment);
    setEditingStatus(String(payment.status));
    setError("");
    setSuccess("");
  };

  const closePaymentDetails = () => {
    setSelectedPayment(null);
    setEditingStatus("");
  };

  const handleUpdateStatus = async () => {
    if (!selectedPayment) return;

    const newStatus = Number(editingStatus);

    if (newStatus === Number(selectedPayment.status)) {
      return;
    }

    try {
      setSavingStatus(true);
      setError("");
      setSuccess("");

      await apiPatch(`/api/Payments/${selectedPayment.paymentId}/status`, {
        status: newStatus,
      });

      const updatedPayment = {
        ...selectedPayment,
        status: newStatus,
        paidDate:
          newStatus === 2 ? new Date().toISOString() : selectedPayment.paidDate,
      };

      setPayments((previous) =>
        previous.map((payment) =>
          payment.paymentId === selectedPayment.paymentId
            ? updatedPayment
            : payment,
        ),
      );

      setSelectedPayment(updatedPayment);
      setSuccess("Payment status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update payment status.",
      );
    } finally {
      setSavingStatus(false);
    }
  };

  const getAvailableStatuses = (status) => {
    switch (Number(status)) {
      case 1:
        return [
          { value: "1", label: "Pending" },
          { value: "2", label: "Paid" },
          { value: "3", label: "Failed" },
        ];
      case 2:
        return [
          { value: "2", label: "Paid" },
          { value: "4", label: "Refunded" },
        ];
      case 3:
        return [{ value: "3", label: "Failed" }];
      case 4:
        return [{ value: "4", label: "Refunded" }];
      default:
        return [{ value: String(status), label: "Unknown" }];
    }
  };

  const getOrderTypeName = (type) => {
    switch (Number(type)) {
      case 1:
        return "Dine In";
      case 2:
        return "Pickup";
      case 3:
        return "Delivery";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="teller-orders-page teller-payments-page">
      <div className="teller-orders-heading">
        <div>
          <h1>
            <CreditCard size={27} />
            Payment Management
          </h1>
          <p>Monitor customer payments and manage payment statuses.</p>
        </div>

        <button
          className="teller-orders-refresh"
          onClick={() => loadPayments(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "teller-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="teller-orders-alert teller-orders-error">{error}</div>
      )}

      {success && !selectedPayment && (
        <div className="teller-orders-alert teller-orders-success">
          {success}
        </div>
      )}

      {/* NEW ORDER PAYMENT */}
      {newOrder && (
        <section className="teller-new-payment-card">
          <div className="teller-new-payment-heading">
            <div>
              <span className="teller-new-payment-icon">
                <Receipt size={22} />
              </span>
              <div>
                <h2>New Order Payment</h2>
                <p>Complete the payment for the order just created.</p>
              </div>
            </div>

            <span className="teller-new-payment-order-number">
              {newOrder.orderNumber || `Order #${newOrder.orderId}`}
            </span>
          </div>

          <div className="teller-new-payment-content">
            <div className="teller-new-payment-order-details">
              <h3>Order Information</h3>

              <div className="teller-new-payment-info-grid">
                <div>
                  <span>
                    <UserRound size={14} /> Customer
                  </span>
                  <strong>{newOrder.customerName || "—"}</strong>
                </div>

                <div>
                  <span>
                    <Phone size={14} /> Phone Number
                  </span>
                  <strong>{newOrder.customerPhone || "—"}</strong>
                </div>

                <div>
                  <span>
                    <ShoppingBag size={14} /> Order Type
                  </span>
                  <strong>{getOrderTypeName(newOrder.orderType)}</strong>
                </div>

                {newOrder.customerAddress && (
                  <div>
                    <span>
                      <MapPin size={14} /> Delivery Address
                    </span>
                    <strong>{newOrder.customerAddress}</strong>
                  </div>
                )}
              </div>

              <h3 className="teller-new-payment-items-title">Ordered Items</h3>

              <div className="teller-new-payment-items">
                {(newOrder.items || []).map((item, index) => (
                  <div
                    className="teller-new-payment-item"
                    key={item.orderItemId || item.menuItemId || index}
                  >
                    <div>
                      <strong>{item.itemName}</strong>
                      <span>
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </span>
                    </div>
                    <strong>
                      {formatCurrency(
                        item.subtotal ?? item.quantity * item.unitPrice,
                      )}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="teller-new-payment-checkout">
              <h3>Payment Summary</h3>

              <div className="teller-new-payment-total-row">
                <span>Subtotal</span>
                <strong>{formatCurrency(newOrder.subtotal)}</strong>
              </div>

              <div className="teller-new-payment-total-row">
                <span>Delivery Fee</span>
                <strong>{formatCurrency(newOrder.deliveryFee)}</strong>
              </div>

              <div className="teller-new-payment-grand-total">
                <span>Total Amount</span>
                <strong>{formatCurrency(newOrder.totalAmount)}</strong>
              </div>

              {checkingOrderPayment ? (
                <p className="teller-new-payment-checking">
                  Checking existing payment...
                </p>
              ) : orderPayment ? (
                <div className="teller-new-payment-existing">
                  <CheckCircle size={20} />
                  <div>
                    <strong>Payment record already exists</strong>
                    <span>
                      Payment #{orderPayment.paymentId} ·{" "}
                      {getMethodName(orderPayment.method)} ·{" "}
                      {getStatusName(orderPayment.status)}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <label className="teller-new-payment-label">
                    Payment Method
                    <select
                      value={paymentMethod}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    >
                      <option value="1">Cash</option>
                      <option value="2">GCash</option>
                      <option value="3">Bank Transfer</option>
                    </select>
                  </label>

                  <label className="teller-new-payment-label">
                    Reference Number (Optional)
                    <input
                      type="text"
                      value={referenceNumber}
                      onChange={(event) =>
                        setReferenceNumber(event.target.value)
                      }
                      placeholder="Enter reference number"
                      maxLength={100}
                    />
                  </label>

                  {orderPaymentError && (
                    <div className="teller-orders-alert teller-orders-error">
                      {orderPaymentError}
                    </div>
                  )}

                  <button
                    type="button"
                    className="teller-new-payment-submit"
                    onClick={handleCreatePayment}
                    disabled={creatingPayment || checkingOrderPayment}
                  >
                    <Plus size={17} />
                    {creatingPayment ? "Creating Payment..." : "Create Payment"}
                  </button>
                </>
              )}

              {orderPaymentSuccess && (
                <div className="teller-orders-alert teller-orders-success">
                  {orderPaymentSuccess}
                </div>
              )}

              {orderPaymentError && orderPayment && (
                <div className="teller-orders-alert teller-orders-error">
                  {orderPaymentError}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="teller-orders-summary">
        <div className="teller-orders-summary-card">
          <div className="teller-orders-summary-icon total">
            <Wallet size={22} />
          </div>
          <div>
            <p>Total Payments</p>
            <h2>{summary.total}</h2>
          </div>
        </div>

        <div className="teller-orders-summary-card">
          <div className="teller-orders-summary-icon pending">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending Payments</p>
            <h2>{summary.pending}</h2>
          </div>
        </div>

        <div className="teller-orders-summary-card">
          <div className="teller-orders-summary-icon completed">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Paid Payments</p>
            <h2>{summary.paid}</h2>
          </div>
        </div>

        <div className="teller-orders-summary-card">
          <div className="teller-orders-summary-icon cancelled">
            <XCircle size={22} />
          </div>
          <div>
            <p>Failed Payments</p>
            <h2>{summary.failed}</h2>
          </div>
        </div>
      </div>

      <div className="teller-orders-table-card">
        <div className="teller-orders-toolbar">
          <div className="teller-orders-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order number, reference, or payment ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="1">Pending</option>
            <option value="2">Paid</option>
            <option value="3">Failed</option>
            <option value="4">Refunded</option>
          </select>

          <select
            value={methodFilter}
            onChange={(event) => setMethodFilter(event.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="1">Cash</option>
            <option value="2">GCash</option>
            <option value="3">Bank Transfer</option>
          </select>
        </div>

        <div className="teller-orders-table-wrapper">
          <table className="teller-orders-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Order Number</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date Created</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="teller-orders-empty">
                    Loading payments...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="teller-orders-empty">
                    No payments found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>#{payment.paymentId}</td>
                    <td>{payment.orderNumber || "—"}</td>
                    <td>{getMethodName(payment.method)}</td>
                    <td className="teller-payment-amount">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td>
                      <span
                        className={`teller-orders-status ${getStatusClass(
                          payment.status,
                        )}`}
                      >
                        {getStatusName(payment.status)}
                      </span>
                    </td>
                    <td>{formatDate(payment.createdDate)}</td>
                    <td>
                      <button
                        className="teller-orders-action-btn"
                        title="View payment details"
                        onClick={() => openPaymentDetails(payment)}
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && (
          <div className="teller-orders-table-footer">
            Showing {filteredPayments.length} of {payments.length} payments
          </div>
        )}
      </div>

      {selectedPayment && (
        <div
          className="teller-order-modal-overlay"
          onClick={closePaymentDetails}
        >
          <div
            className="teller-order-modal teller-payment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="teller-order-modal-header">
              <div>
                <h2>Payment Details</h2>
                <p>Payment #{selectedPayment.paymentId}</p>
              </div>

              <button
                className="teller-payment-close-button"
                onClick={closePaymentDetails}
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <div className="teller-order-modal-body">
              {error && (
                <div className="teller-orders-alert teller-orders-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="teller-orders-alert teller-orders-success">
                  {success}
                </div>
              )}

              <div className="teller-payment-details-grid">
                <div>
                  <span>Order Number</span>
                  <strong>{selectedPayment.orderNumber || "—"}</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{getMethodName(selectedPayment.method)}</strong>
                </div>

                <div>
                  <span>Amount</span>
                  <strong>{formatCurrency(selectedPayment.amount)}</strong>
                </div>

                <div>
                  <span>Reference Number</span>
                  <strong>{selectedPayment.referenceNumber || "—"}</strong>
                </div>

                <div>
                  <span>Date Created</span>
                  <strong>{formatDate(selectedPayment.createdDate)}</strong>
                </div>

                <div>
                  <span>Paid Date</span>
                  <strong>{formatDate(selectedPayment.paidDate)}</strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong>
                    <span
                      className={`teller-orders-status ${getStatusClass(
                        selectedPayment.status,
                      )}`}
                    >
                      {getStatusName(selectedPayment.status)}
                    </span>
                  </strong>
                </div>
              </div>

              <div className="teller-payment-status-editor">
                <label htmlFor="teller-payment-status">
                  Update Payment Status
                </label>

                <select
                  id="teller-payment-status"
                  value={editingStatus}
                  onChange={(event) => setEditingStatus(event.target.value)}
                  disabled={
                    Number(selectedPayment.status) === 3 ||
                    Number(selectedPayment.status) === 4
                  }
                >
                  {getAvailableStatuses(selectedPayment.status).map(
                    (status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            <div className="teller-order-modal-footer teller-payment-modal-footer">
              <button
                className="teller-payment-cancel-button"
                onClick={closePaymentDetails}
                type="button"
              >
                Close
              </button>

              <button
                className="teller-payment-save-button"
                onClick={handleUpdateStatus}
                disabled={
                  savingStatus ||
                  Number(editingStatus) === Number(selectedPayment.status) ||
                  Number(selectedPayment.status) === 3 ||
                  Number(selectedPayment.status) === 4
                }
                type="button"
              >
                <Save size={17} />
                {savingStatus ? "Saving..." : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TellerPaymentsPage;
