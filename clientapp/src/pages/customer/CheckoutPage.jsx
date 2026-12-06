
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  AlertCircle,
  LoaderCircle,
  Mail,
} from 'lucide-react';

import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { createOrder } from '../../services/orderService.js';

function CheckoutPage() {
  const navigate = useNavigate();

  const { user } = useAuth();
  const { cartItems, subtotal, clearCart } = useCart();

  const [customerInfo, setCustomerInfo] = useState({
    fullName: '',
    mobileNumber: '',
    orderType: 'Dine-in',
    customerAddress: '',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Populate checkout fields using the authenticated customer account.
  useEffect(() => {
    if (!user) return;

    setCustomerInfo((currentInfo) => ({
      ...currentInfo,
      fullName: [user.firstName, user.lastName]
        .filter(Boolean)
        .join(' '),
      mobileNumber: user.phoneNumber || '',
    }));
  }, [user]);

  function handleChange(event) {
    const { name, value } = event.target;

    setCustomerInfo((currentInfo) => ({
      ...currentInfo,
      [name]: value,
    }));

    setError('');
  }

  function formatPrice(price) {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
    }).format(price);
  }

  function getOrderTypeValue(orderType) {
    const orderTypes = {
      'Dine-in': 1,
      Pickup: 2,
      Delivery: 3,
    };

    return orderTypes[orderType];
  }

  function getErrorMessage(err) {
    const data = err.response?.data;

    if (typeof data === 'string') {
      return data;
    }

    if (data?.message) {
      return data.message;
    }

    if (data?.errors) {
      return Object.values(data.errors).flat().join(' ');
    }

    return err.message || 'Unable to place your order. Please try again.';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (cartItems.length === 0) {
      setError('Your cart is empty. Please add menu items before checkout.');
      return;
    }

    const fullName = customerInfo.fullName.trim();
    const mobileNumber = customerInfo.mobileNumber.trim();
    const customerAddress = customerInfo.customerAddress.trim();

    if (fullName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (fullName.length > 150) {
      setError('Your name cannot exceed 150 characters.');
      return;
    }

    const phonePattern = /^(09\d{9}|639\d{9}|\+639\d{9})$/;

    if (!phonePattern.test(mobileNumber)) {
      setError('Please enter a valid Philippine mobile number.');
      return;
    }

    if (
      customerInfo.orderType === 'Delivery' &&
      !customerAddress
    ) {
      setError('Please enter your delivery address.');
      return;
    }

    if (customerAddress.length > 500) {
      setError('Delivery address cannot exceed 500 characters.');
      return;
    }

    if (customerInfo.notes.length > 1000) {
      setError('Order notes cannot exceed 1000 characters.');
      return;
    }

    const order = {
      customerName: fullName,
      customerPhone: mobileNumber,
      customerAddress:
        customerInfo.orderType === 'Delivery'
          ? customerAddress
          : null,
      orderType: getOrderTypeValue(customerInfo.orderType),
      notes: customerInfo.notes.trim() || null,
      items: cartItems.map((item) => ({
        menuItemId: Number(item.menuItemId),
        quantity: Number(item.quantity),
      })),
    };

    try {
      setIsSubmitting(true);

      const createdOrder = await createOrder(order);

      if (!createdOrder?.orderNumber) {
        throw new Error(
          'The order was submitted, but the server did not return the expected order details. Please check your orders before trying again.'
        );
      }

      // Clear the cart only after successful order creation.
      clearCart();

      navigate('/order-success', {
        replace: true,
        state: {
          order: createdOrder,
          paymentMethod,
        },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  // Temporary frontend estimate. The backend calculates the final fee.
  const deliveryFee = customerInfo.orderType === 'Delivery' ? 50 : 0;
  const estimatedTotal = subtotal + deliveryFee;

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

        <form onSubmit={handleSubmit}>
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
                      maxLength={150}
                      required
                    />
                  </div>

                  <div className="customer-checkout-field">
                    <label htmlFor="mobileNumber">Mobile Number</label>
                    <input
                      id="mobileNumber"
                      name="mobileNumber"
                      type="tel"
                      placeholder="09XXXXXXXXX"
                      value={customerInfo.mobileNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="customer-checkout-field">
                    <label>Registered Email</label>
                    <div className="customer-checkout-account-email">
                      <Mail size={17} />
                      <span>{user?.email || 'No email available'}</span>
                    </div>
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

                  {customerInfo.orderType === 'Delivery' && (
                    <div className="customer-checkout-field">
                      <label htmlFor="customerAddress">
                        Delivery Address
                      </label>
                      <textarea
                        id="customerAddress"
                        name="customerAddress"
                        placeholder="Enter your complete delivery address..."
                        rows="4"
                        value={customerInfo.customerAddress}
                        onChange={handleChange}
                        maxLength={1000}
                        required
                      />
                    </div>
                  )}

                  <div className="customer-checkout-field">
                    <label htmlFor="notes">Order Notes (Optional)</label>
                    <textarea
                      id="notes"
                      name="notes"
                      placeholder="Add special instructions for your order..."
                      rows="4"
                      value={customerInfo.notes}
                      onChange={handleChange}
                      maxLength={1000}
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

                <p className="customer-checkout-note">
                  Payment selection is currently for display only.
                  Payment processing will be integrated separately.
                </p>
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
                <span>Estimated Delivery Fee</span>
                <strong>{formatPrice(deliveryFee)}</strong>
              </div>

              <div className="customer-checkout-summary-total">
                <span>Estimated Total</span>
                <strong>{formatPrice(estimatedTotal)}</strong>
              </div>

              {error && (
                <div
                  className="customer-checkout-error"
                  role="alert"
                >
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="customer-checkout-place-order"
                disabled={isSubmitting || cartItems.length === 0}
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle size={18} className="checkout-spinner" />
                    Placing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>

              <p className="customer-checkout-note">
                Your final delivery fee and total will be calculated by
                the server when your order is submitted.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </section>
  );
}

export default CheckoutPage;
