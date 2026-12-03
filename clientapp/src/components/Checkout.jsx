import { useState } from "react";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";
import { createPayment } from "../services/paymentService";
import OrderConfirmation from "./OrderConfirmation";

function Checkout() {
  const { cartItems, subtotal, clearCart } = useCart();
const [pendingOrder, setPendingOrder] = useState(null);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    orderType: "1",
    customerAddress: "",
    notes: "",
    paymentMethod: "1",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const deliveryFee = form.orderType === "3" ? 60 : 0;

  const estimatedTotal = subtotal + deliveryFee;

  if (completedOrder) {
    return (
      <OrderConfirmation
        order={completedOrder}
        onNewOrder={() => setCompletedOrder(null)}
      />
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
      ...(name === "orderType" && value !== "3" ? { customerAddress: "" } : {}),
    }));
  }

  
async function handleSubmit(event) {
  event.preventDefault();

  if (submitting) {
    return;
  }

  setError('');

  if (cartItems.length === 0) {
    setError('Please add at least one item to your cart.');
    return;
  }

  const phone = form.customerPhone.trim();

  if (!isValidPhilippineMobileNumber(phone)) {
    setError('Please enter a valid Philippine mobile number.');
    return;
  }

  if (
    form.orderType === '3' &&
    !form.customerAddress.trim()
  ) {
    setError('Delivery address is required for delivery orders.');
    return;
  }

  try {
    setSubmitting(true);

    let order = pendingOrder;

    // Create the order only if one does not already exist.
    if (!order) {
      const orderData = {
        customerName: form.customerName.trim(),
        customerPhone: phone,
        customerAddress: form.customerAddress.trim() || null,
        orderType: Number(form.orderType),
        notes: form.notes.trim() || null,
        items: cartItems.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity
        }))
      };

      order = await createOrder(orderData);
      setPendingOrder(order);
    }

    // Create payment for the existing order.
    const payment = {
      orderId: order.orderId,
      method: Number(form.paymentMethod),
      referenceNumber: ''
    };

    await createPayment(payment);

    setCompletedOrder(order);
    setPendingOrder(null);
    clearCart();
  } catch (err) {
    setError(
      err.message || 'Something went wrong during checkout.'
    );
  } finally {
    setSubmitting(false);
  }
}

  function isValidPhilippineMobileNumber(phone) {
    return /^(09\d{9}|639\d{9}|\+639\d{9})$/.test(phone);
  }

  return (
    <section className="checkout">
      <h2>Checkout</h2>

      <div className="checkout-summary">
        <h3>Order Summary</h3>

        <div className="checkout-summary-items">
          {cartItems.map((item) => (
            <div className="checkout-summary-item" key={item.menuItemId}>
              <div>
                <strong>{item.itemName}</strong>
                <span>
                  ₱{item.price.toFixed(2)} × {item.quantity}
                </span>
              </div>

              <strong>₱{(item.price * item.quantity).toFixed(2)}</strong>
            </div>
          ))}
        </div>

        <div className="checkout-summary-totals">
          <p>
            <span>Subtotal</span>
            <strong>₱{subtotal.toFixed(2)}</strong>
          </p>

          <p>
            <span>Delivery Fee</span>
            <strong>₱{deliveryFee.toFixed(2)}</strong>
          </p>

          <p className="checkout-summary-total">
            <span>Total</span>
            <strong>₱{estimatedTotal.toFixed(2)}</strong>
          </p>
        </div>
      </div>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <div className="checkout-field">
          <label htmlFor="customerName">Customer Name</label>

          <input
            id="customerName"
            name="customerName"
            type="text"
            value={form.customerName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="checkout-field">
          <label htmlFor="customerPhone">Phone Number</label>

          <input
            id="customerPhone"
            name="customerPhone"
            type="tel"
            value={form.customerPhone}
            onChange={handleChange}
            placeholder="09XXXXXXXXX"
            pattern="^(09\d{9}|639\d{9}|\+639\d{9})$"
            title="Enter a valid Philippine mobile number."
            maxLength={13}
            required
          />
        </div>

        <div className="checkout-field">
          <label htmlFor="orderType">Order Type</label>

          <select
            id="orderType"
            name="orderType"
            value={form.orderType}
            onChange={handleChange}
          >
            <option value="1">Dine In</option>
            <option value="2">Pickup</option>
            <option value="3">Delivery</option>
          </select>
        </div>

        <div className="checkout-field">
          <label>Payment Method</label>

          <div className="payment-method-options">
            <label className="payment-method-option">
              <input
                type="radio"
                name="paymentMethod"
                value="1"
                checked={form.paymentMethod === "1"}
                onChange={handleChange}
              />
              <span>Cash</span>
            </label>

            <label className="payment-method-option">
              <input
                type="radio"
                name="paymentMethod"
                value="2"
                checked={form.paymentMethod === "2"}
                onChange={handleChange}
              />
              <span>GCash</span>
            </label>

            <label className="payment-method-option">
              <input
                type="radio"
                name="paymentMethod"
                value="3"
                checked={form.paymentMethod === "3"}
                onChange={handleChange}
              />
              <span>Maya</span>
            </label>
          </div>
        </div>

        {form.orderType === "3" && (
          <div className="checkout-field">
            <label htmlFor="customerAddress">Delivery Address</label>

            <textarea
              id="customerAddress"
              name="customerAddress"
              value={form.customerAddress}
              onChange={handleChange}
              placeholder="Enter your complete delivery address"
              rows="3"
              required
            />
          </div>
        )}

        <div className="checkout-field">
          <label htmlFor="notes">Notes</label>

          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Optional notes"
            rows="3"
          />
        </div>

        {error && <p className="checkout-error">{error}</p>}

        <button type="submit" className="checkout-button" disabled={submitting}>
          {submitting ? "Creating Order..." : "Continue"}
        </button>
      </form>
    </section>
  );
}

export default Checkout;
