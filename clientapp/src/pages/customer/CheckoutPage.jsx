
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
} from 'lucide-react';

import { useCart } from '../../context/CartContext.jsx';

function CheckoutPage() {
  const { cartItems, subtotal } = useCart();

  const [customerInfo, setCustomerInfo] = useState({
    fullName: 'Justine Paul Adan',
    mobileNumber: '09XXXXXXXXX',
    orderType: 'Dine-in',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  function handleChange(event) {
    const { name, value } = event.target;

    setCustomerInfo((currentInfo) => ({
      ...currentInfo,
      [name]: value,
    }));
  }

  function formatPrice(price) {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
    }).format(price);
  }

  // Delivery fee is charged only for Delivery orders.
  const deliveryFee = customerInfo.orderType === 'Delivery' ? 50 : 0;
  const total = subtotal + deliveryFee;

  return (
    <section className="customer-checkout-page">
      <div className="container">
        <div className="customer-checkout-heading">
          <div className="customer-checkout-heading-icon">
            <ShoppingBag size={40} />
          </div>

          <div>
            <h1>Checkout</h1>
            <p>Complete your information to place your order.</p>
          </div>
        </div>

        <Link to="/cart" className="customer-checkout-back">
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <div className="customer-checkout-content">
          <div className="customer-checkout-form">
            {/* Customer Information */}
            <div className="customer-checkout-card">
              <h2>
                <MapPin size={21} />
                Delivery Information
              </h2>

              <div className="customer-checkout-fields">
                <div className="customer-checkout-field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={customerInfo.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="customer-checkout-field">
                  <label htmlFor="mobileNumber">Mobile Number</label>
                  <input
                    id="mobileNumber"
                    name="mobileNumber"
                    type="tel"
                    placeholder="Enter your mobile number"
                    value={customerInfo.mobileNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="customer-checkout-field">
                  <label htmlFor="orderType">Order Type</label>
                  <select
                    id="orderType"
                    name="orderType"
                    value={customerInfo.orderType}
                    onChange={handleChange}
                  >
                    <option value="Delivery">Delivery</option>
                    <option value="Pickup">Pickup</option>
                    <option value="Dine-in">Dine-in</option>
                  </select>
                </div>

                <div className="customer-checkout-field">
                  <label htmlFor="notes">Order Notes (Optional)</label>
                  <textarea
                    id="notes"
                    name="notes"
                    placeholder="Add special instructions for your order..."
                    rows="4"
                    value={customerInfo.notes}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="customer-checkout-card">
              <h2>
                <CreditCard size={21} />
                Payment Method
              </h2>

              <div className="customer-checkout-payment-options">
                {['Cash', 'GCash', 'Bank Transfer'].map((method) => (
                  <label
                    key={method}
                    className={`customer-checkout-payment-option ${
                      paymentMethod === method ? 'active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                    />

                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="customer-checkout-summary">
            <h2>
              <ShoppingBag size={20} />
              Order Summary
            </h2>

            <div className="customer-checkout-summary-items">
              {cartItems.map((item) => (
                <div
                  className="customer-checkout-summary-item"
                  key={item.menuItemId}
                >
                  <div>
                    <span>{item.itemName}</span>
                    <small>Quantity: {item.quantity}</small>
                  </div>

                  <strong>
                    {formatPrice(Number(item.price) * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="customer-checkout-summary-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="customer-checkout-summary-row">
              <span>Delivery Fee</span>
              <strong>{formatPrice(deliveryFee)}</strong>
            </div>

            <div className="customer-checkout-summary-total">
              <span>Total Amount</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              type="button"
              className="customer-checkout-place-order"
              disabled
            >
              Place Order
            </button>

            <p className="customer-checkout-note">
              Order submission will be enabled after backend integration.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default CheckoutPage;
