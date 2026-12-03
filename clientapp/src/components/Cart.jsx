import { useCart } from '../context/CartContext';

function Cart() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    subtotal
  } = useCart();

  return (
    <section className="cart">
      <h2>Your Cart</h2>

      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map(item => (
              <article
                className="cart-item"
                key={item.menuItemId}
              >
                <div>
                  <h3>{item.itemName}</h3>
                  <p>₱{item.price.toFixed(2)} each</p>
                </div>

                <div className="cart-item-actions">
                  <button
                    onClick={() =>
                      decreaseQuantity(item.menuItemId)
                    }
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() =>
                      increaseQuantity(item.menuItemId)
                    }
                  >
                    +
                  </button>

                  <button
                    onClick={() =>
                      removeFromCart(item.menuItemId)
                    }
                  >
                    Remove
                  </button>
                </div>

                <strong>
                  ₱{(item.price * item.quantity).toFixed(2)}
                </strong>
              </article>
            ))}
          </div>

          <div className="cart-summary">
            <strong>
              Subtotal: ₱{subtotal.toFixed(2)}
            </strong>
          </div>
        </>
      )}
    </section>
  );
}

export default Cart;