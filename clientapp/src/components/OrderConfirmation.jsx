import OrderStatus from './OrderStatus';

function OrderConfirmation({ order, onNewOrder }) {
  return (
    <section className="order-confirmation">
      <div className="order-confirmation-content">
        <h2>Order Confirmed!</h2>

        <p className="order-confirmation-message">
          Thank you for ordering from Dobol John's Lomi House.
        </p>

        <div className="order-confirmation-details">
          <p>
            <strong>Order Number:</strong>{' '}
            {order.orderNumber}
          </p>

          <p>
            <strong>Customer:</strong>{' '}
            {order.customerName}
          </p>

          <p>
            <strong>Order Type:</strong>{' '}
            {getOrderTypeName(order.orderType)}
          </p>

          <div className="order-confirmation-total">
            <p>
              <span>Subtotal</span>
              <strong>
                ₱{order.subtotal.toFixed(2)}
              </strong>
            </p>

            <p>
              <span>Delivery Fee</span>
              <strong>
                ₱{order.deliveryFee.toFixed(2)}
              </strong>
            </p>

            <p className="order-total">
              <span>Total</span>
              <strong>
                ₱{order.totalAmount.toFixed(2)}
              </strong>
            </p>
          </div>
        </div>

    <OrderStatus order={order} />
    
        <button
          className="new-order-button"
          onClick={onNewOrder}
        >
          Place Another Order
        </button>
      </div>
    </section>
  );
}

function getOrderTypeName(orderType) {
  switch (orderType) {
    case 1:
      return 'Dine In';
    case 2:
      return 'Pickup';
    case 3:
      return 'Delivery';
    default:
      return 'Unknown';
  }
}

export default OrderConfirmation;