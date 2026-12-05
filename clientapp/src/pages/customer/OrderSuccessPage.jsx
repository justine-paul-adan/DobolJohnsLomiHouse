
import { Link, useLocation, Navigate } from 'react-router-dom';
import { CheckCircle, ClipboardList, Home } from 'lucide-react';

function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return <Navigate to="/" replace />;
  }

  function formatPrice(price) {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
    }).format(Number(price) || 0);
  }

  function formatDate(date) {
    if (!date) return 'Just now';

    return new Date(date).toLocaleString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  return (
    <section className="customer-order-success">
      <div className="container">
        <div className="customer-order-success-banner">

          <div className="customer-order-success-message-section">
            <div className="customer-order-success-icon">
              <CheckCircle size={78} strokeWidth={2.5} />
            </div>

            <div className="customer-order-success-message-content">
              <h1>Order Placed Successfully!</h1>

              <p>
                Thank you for ordering at Dobol John's Lomi House.
                <br />
                Your order has been received and is being prepared.
              </p>

              <Link to="/" className="customer-order-success-home">
                <Home size={17} />
                Back to Home
              </Link>
            </div>
          </div>

          <div className="customer-order-success-details">
            <div className="customer-order-success-details-heading">
              <ClipboardList size={19} />
              <strong>Order Details</strong>
            </div>

            <div className="customer-order-success-detail-row">
              <span>Order Number:</span>
              <strong className="customer-order-success-order-number">
                #{order.orderNumber}
              </strong>
            </div>

            <div className="customer-order-success-detail-row">
              <span>Order Date:</span>
              <strong>{formatDate(order.createdDate)}</strong>
            </div>
          </div>

          <div className="customer-order-success-total">
            <span>Total Amount</span>
            <strong>{formatPrice(order.totalAmount)}</strong>
          </div>

        </div>
      </div>
    </section>
  );
}

export default OrderSuccessPage;
