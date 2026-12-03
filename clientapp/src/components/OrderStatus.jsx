function OrderStatus({ order }) {
  const statuses = [
    { value: 1, label: 'Order Placed' },
    { value: 2, label: 'Confirmed' },
    { value: 3, label: 'Preparing' },
    { value: 4, label: 'Ready' },
    { value: 5, label: 'Completed' }
  ];

  return (
    <section className="order-status">
      <h2>Order Status</h2>

      <p>
        <strong>Order Number:</strong>{' '}
        {order.orderNumber}
      </p>

      <div className="order-status-list">
        {statuses.map(status => {
          const isCompleted =
            order.status >= status.value;

          const isCurrent =
            order.status === status.value;

          return (
            <div
              className={`order-status-item ${
                isCompleted ? 'completed' : ''
              } ${isCurrent ? 'current' : ''}`}
              key={status.value}
            >
              <div className="order-status-indicator">
                {isCompleted ? '✓' : '○'}
              </div>

              <span>{status.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default OrderStatus;