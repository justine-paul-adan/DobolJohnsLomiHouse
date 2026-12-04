import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import {
  getAllPayments,
  updatePaymentStatus,
} from "../../services/paymentService";

function TellerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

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

  useEffect(() => {
    loadPayments();
  }, []);

  function formatMethod(method) {
    const methods = {
      1: "Cash",
      2: "GCash",
      3: "Bank Transfer",
    };

    return typeof method === "number"
      ? methods[method] || "Unknown"
      : method || "Unknown";
  }

  function formatStatus(status) {
    const statuses = {
      1: "Pending",
      2: "Paid",
      3: "Failed",
      4: "Refunded",
    };

    return typeof status === "number"
      ? statuses[status] || "Unknown"
      : status || "Unknown";
  }

  async function handleStatusUpdate(paymentId, status) {
  try {
    setErrorMessage("");

    const statusValues = {
      Pending: 1,
      Paid: 2,
      Failed: 3,
      Refunded: 4,
    };

    await updatePaymentStatus(paymentId, statusValues[status]);
    await loadPayments();
  } catch (error) {
    setErrorMessage(error.message || "Unable to update payment status.");
  }
}

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.orderNumber
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      payment.referenceNumber
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      selectedStatus === "All" ||
      formatStatus(payment.status) === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-container">
      <PageHeader
        title="Payment Management"
        description="View payment records and manage payment statuses."
      />

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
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
          <p>Payment records will appear here.</p>
        </div>
      )}

      {!isLoading && filteredPayments.length > 0 && (
        <div className="payment-list">
          {filteredPayments.map((payment) => (
            <div className="card payment-card" key={payment.paymentId}>
              <div className="payment-card-header">
                <div>
                  <h2>{payment.orderNumber}</h2>
                  <p>Payment ID: {payment.paymentId}</p>
                </div>

                <span className="order-status">
                  {formatStatus(payment.status)}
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
                <label htmlFor={`payment-status-${payment.paymentId}`}>
                  Update Payment Status
                </label>

                <select
                  id={`payment-status-${payment.paymentId}`}
                  className="form-control"
                  value={formatStatus(payment.status)}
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TellerPaymentsPage;