
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import { useCart } from "../../context/CartContext";

import { createOrder } from "../../services/orderService";
import { createPayment } from "../../services/paymentService";

function CheckoutPage() {
  const navigate = useNavigate();

  const { cartItems, subtotal, totalItems, clearCart } = useCart();

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    paymentMethod: "1",
    referenceNumber: "",
    orderType: "1",
    customerAddress: "",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [pendingOrder, setPendingOrder] = useState(null);
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  const deliveryFee = formData.orderType === "3" ? 60 : 0;
  const totalAmount = subtotal + deliveryFee;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting || cartItems.length === 0) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      let order = pendingOrder;

      // Create the order only once.
      if (!order) {
        const orderPayload = {
          customerName: formData.customerName.trim(),
          customerPhone: formData.customerPhone.trim(),
          customerAddress:
            formData.orderType === "3"
              ? formData.customerAddress.trim()
              : null,
          orderType: Number(formData.orderType),
          notes: formData.notes.trim() || null,
          items: cartItems.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
          })),
        };

        order = await createOrder(orderPayload);
        setPendingOrder(order);
      }

      // Create payment using the returned OrderId.
      const paymentPayload = {
        orderId: order.orderId,
        method: Number(formData.paymentMethod),
        referenceNumber: formData.referenceNumber.trim() || null,
      };

      const payment = await createPayment(paymentPayload);

      setOrderConfirmation({ order, payment });
      setPendingOrder(null);
      clearCart();
    } catch (error) {
      setErrorMessage(
        error.message || "Unable to complete your order. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Display confirmation after successful order and payment creation.
  if (orderConfirmation) {
    const { order, payment } = orderConfirmation;

    return (
      <div className="page-container">
        <div className="card checkout-card">
          <h1 className="page-title">Order Placed Successfully!</h1>

          <p>Your order has been received.</p>

          <div className="summary-row">
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>

          <div className="summary-row">
            <span>Order Status</span>
            <strong>{order.status}</strong>
          </div>

          <div className="summary-row">
            <span>Payment Method</span>
            <strong>{payment.method}</strong>
          </div>

          <div className="summary-row">
            <span>Payment Status</span>
            <strong>{payment.status}</strong>
          </div>

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>₱{Number(order.totalAmount).toFixed(2)}</strong>
          </div>

          <Button onClick={() => navigate("/my-orders")}>
            View My Orders
          </Button>
        </div>
      </div>
    );
  }

  // Display checkout form.
  return (
    <div className="page-container">
      <PageHeader
        title="Checkout"
        description="Please provide your order and contact details."
      />

      <div className="checkout-layout">
        <div className="card checkout-card">
          <form className="checkout-form" onSubmit={handleSubmit}>
            {errorMessage && (
              <div className="error-message">
                {errorMessage}
              </div>
            )}

            <label htmlFor="customerName">Full Name</label>
            <input
              id="customerName"
              name="customerName"
              className="form-control"
              value={formData.customerName}
              onChange={handleChange}
              placeholder="Enter your full name"
              maxLength={150}
              required
            />

            <label htmlFor="customerPhone">Mobile Number</label>
            <input
              id="customerPhone"
              name="customerPhone"
              className="form-control"
              value={formData.customerPhone}
              onChange={handleChange}
              placeholder="09XXXXXXXXX"
              maxLength={13}
              required
            />

            <label htmlFor="orderType">Order Type</label>
            <select
              id="orderType"
              name="orderType"
              className="form-control"
              value={formData.orderType}
              onChange={handleChange}
            >
              <option value="1">Dine-in</option>
              <option value="2">Pickup</option>
              <option value="3">Delivery</option>
            </select>

            {formData.orderType === "3" && (
              <>
                <label htmlFor="customerAddress">Delivery Address</label>
                <textarea
                  id="customerAddress"
                  name="customerAddress"
                  className="form-control"
                  value={formData.customerAddress}
                  onChange={handleChange}
                  placeholder="Enter your complete delivery address"
                  maxLength={500}
                  required
                />
              </>
            )}

            <label htmlFor="notes">Order Notes (Optional)</label>
            <textarea
              id="notes"
              name="notes"
              className="form-control"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Special instructions..."
              maxLength={1000}
            />

            <label htmlFor="paymentMethod">Payment Method</label>
            <select
              id="paymentMethod"
              name="paymentMethod"
              className="form-control"
              value={formData.paymentMethod}
              onChange={handleChange}
            >
              <option value="1">Cash</option>
              <option value="2">GCash</option>
              <option value="3">Bank Transfer</option>
            </select>

            {formData.paymentMethod !== "1" && (
              <>
                <label htmlFor="referenceNumber">
                  Reference Number (Optional)
                </label>
                <input
                  id="referenceNumber"
                  name="referenceNumber"
                  className="form-control"
                  value={formData.referenceNumber}
                  onChange={handleChange}
                  placeholder="Enter transaction reference number"
                  maxLength={100}
                />
              </>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || cartItems.length === 0}
            >
              {isSubmitting ? "Processing..." : "Place Order"}
            </Button>
          </form>
        </div>

        <div className="card checkout-card checkout-summary">
          <h2>Order Summary</h2>

          {cartItems.map((item) => (
            <div className="summary-row" key={item.menuItemId}>
              <span>
                {item.itemName} × {item.quantity}
              </span>

              <strong>
                ₱{(item.price * item.quantity).toFixed(2)}
              </strong>
            </div>
          ))}

          <div className="summary-row">
            <span>Total Items</span>
            <strong>{totalItems}</strong>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>₱{subtotal.toFixed(2)}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery Fee</span>
            <strong>₱{deliveryFee.toFixed(2)}</strong>
          </div>

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>₱{totalAmount.toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
