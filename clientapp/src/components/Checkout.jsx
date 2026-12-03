import { useState } from 'react';

function Checkout() {
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    orderType: 'DineIn',
    customerAddress: '',
    notes: ''
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(currentForm => ({
      ...currentForm,
      [name]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    console.log('Checkout form:', form);
  }

  return (
    <section className="checkout">
      <h2>Checkout</h2>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <div className="checkout-field">
          <label htmlFor="customerName">
            Customer Name
          </label>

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
          <label htmlFor="customerPhone">
            Phone Number
          </label>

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
          <label htmlFor="orderType">
            Order Type
          </label>

          <select
            id="orderType"
            name="orderType"
            value={form.orderType}
            onChange={handleChange}
          >
            <option value="DineIn">Dine In</option>
            <option value="Pickup">Pickup</option>
            <option value="Delivery">Delivery</option>
          </select>
        </div>

        <div className="checkout-field">
          <label htmlFor="customerAddress">
            Address
          </label>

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
          <label htmlFor="notes">
            Notes
          </label>

          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Optional notes"
            rows="3"
          />
        </div>

        <button type="submit" className="checkout-button">
          Continue
        </button>
      </form>
    </section>
  );
}

export default Checkout;