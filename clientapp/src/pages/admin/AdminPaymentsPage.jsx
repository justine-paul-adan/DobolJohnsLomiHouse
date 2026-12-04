
import { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import {
  getAllPayments,
  updatePaymentStatus,
} from "../../services/paymentService";

function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingPaymentId, setUpdatingPaymentId] = useState(null);

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    try {
      setErrorMessage("");
      const data = await getAllPayments();
      setPayments(data);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load payments.");
    } finally {
      setIsLoading(false);
    }
  }

  function formatMethod(method) {
    const methods = {
      1: "Cash",
      2: "GCash",
      3: "Bank Transfer",
    };

    return methods[method] || method || "Unknown";
  }

  function formatStatus(status) {
    const statuses = {
      1: "Pending",
      2: "Paid",
      3: "Failed",
      4: "Refunded",
    };

    return statuses[status] || status || "Unknown";
  }

  const filteredPayments = useMemo(() => {
    return [...payments]
      .filter((payment) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
          payment.orderNumber?.toLowerCase().includes(search) ||
          payment.referenceNumber?.toLowerCase().includes(search);

        const matchesStatus =
          selectedStatus === "All" ||
          formatStatus(payment.status) === selectedStatus;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdDate).getTime() -
          new Date(a.createdDate).getTime()
      );
  }, [payments, searchTerm, selectedStatus]);

  async function handleStatusUpdate(paymentId, status) {
    try {
      setErrorMessage("");
      setSuccessMessage("");
      setUpdatingPaymentId(paymentId);

      const statusValues = {
        Pending: 1,
        Paid: 2,
        Failed: 3,
        Refunded: 4,
      };

      await updatePaymentStatus(paymentId, statusValues[status]);
      await loadPayments();

      setSuccessMessage("Payment status updated successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Unable to update payment status.");
    } finally {
      setUpdatingPaymentId(null);
    }
  }

  return (
    <div className="page-container">
      <PageHeader
        title="Payment Management"
        description="Monitor payment records and manage payment statuses."
      />

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <div className="card">
        <div className="payment-filters">
          <input
            type="text"
            className="form-control"
            placeholder="Search order number or reference number..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            className="form-control"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>
      </div>

      {isLoading && <p>Loading payments...</p>}

      {!isLoading && filteredPayments.length === 0 && (
        <div className="card">
          <h2>No Payments Found</h2>
          <p>No payment records match your search or filter.</p>
        </div>
      )}

      {!isLoading && filteredPayments.length > 0 && (
        <>
          <p className="admin-payments-count">
            Showing {filteredPayments.length} of {payments.length} payments
          </p>

          <div className="payment-list">
            {filteredPayments.map((payment) => {
              const currentStatus = formatStatus(payment.status);

              return (
                <div className="card payment-card" key={payment.paymentId}>
                  <div className="payment-card-header">
                    <div>
                      <h2>{payment.orderNumber}</h2>
                      <p>Payment ID: {payment.paymentId}</p>
                    </div>

                    <span className="order-status">
                      {currentStatus}
                    </span>
                  </div>

                  <div className="payment-card-info">
                    <div>
                      <span>Amount</span>
                      <strong>
                        ₱{Number(payment.amount).toFixed(2)}
                      </strong>
                    </div>

                    <div>
                      <span>Payment Method</span>
                      <strong>{formatMethod(payment.method)}</strong>
                    </div>

                    <div>
                      <span>Reference Number</span>
                      <strong>{payment.referenceNumber || "N/A"}</strong>
                    </div>

                    <div>
                      <span>Created Date</span>
                      <strong>
                        {new Date(payment.createdDate).toLocaleString("en-PH")}
                      </strong>
                    </div>

                    <div>
                      <span>Paid Date</span>
                      <strong>
                        {payment.paidDate
                          ? new Date(payment.paidDate).toLocaleString("en-PH")
                          : "Not paid"}
                      </strong>
                    </div>
                  </div>

                  <div className="payment-card-actions">
                    <label htmlFor={`admin-payment-status-${payment.paymentId}`}>
                      Update Payment Status
                    </label>

                    <select
                      id={`admin-payment-status-${payment.paymentId}`}
                      className="form-control"
                      value={currentStatus}
                      disabled={updatingPaymentId === payment.paymentId}
                      onChange={(event) =>
                        handleStatusUpdate(
                          payment.paymentId,
                          event.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                      <option value="Refunded">Refunded</option>
                    </select>

                    {updatingPaymentId === payment.paymentId && (
                      <p>Updating payment...</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default AdminPaymentsPage;
