import { useState } from "react";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";
import OrderConfirmation from "./OrderConfirmation";
import { createPayment } from "../services/paymentService";

function Checkout() {
  const { cartItems, clearCart } = useCart();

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
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (cartItems.length === 0) {
      setError("Please add at least one item to your cart.");
      return;
    }

    if (form.orderType === "3" && !form.customerAddress.trim()) {
      setError("Delivery address is required for delivery orders.");
      return;
    }

    const order = {
      customerName: form.customerName.trim(),
      customerPhone: form.customerPhone.trim(),
      customerAddress: form.customerAddress.trim() || null,
      orderType: Number(form.orderType),
      notes: form.notes.trim() || null,
      items: cartItems.map((item) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
      })),
    };

    try {
      setSubmitting(true);

      const result = await createOrder(order);

      const payment = {
        orderId: result.orderId,
        method: Number(form.paymentMethod),
        referenceNumber: "",
      };

      await createPayment(payment);

      setCompletedOrder(result);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="checkout">
      <h2>Checkout</h2>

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

        <div className="checkout-field">
          <label htmlFor="customerAddress">Address</label>

          <textarea
            id="customerAddress"
            name="customerAddress"
            value={form.customerAddress}
            onChange={handleChange}
            placeholder="Enter your delivery address"
            rows="3"
          />
        </div>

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
