import { useCart } from "../../context/CartContext";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import { useNavigate } from "react-router-dom";

function CartPage() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    subtotal,
    totalItems,
  } = useCart();

  const navigate = useNavigate();

  return (
    <div className="page-container">
      <PageHeader
        title="My Shopping Cart"
        description="Review your selected dishes before checkout."
      />

      {cartItems.length === 0 ? (
        <div className="cart-empty card">
          <h2>Your cart is empty</h2>
          <p>Explore our menu and add your favorite dishes!</p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item card" key={item.menuItemId}>
                <div className="cart-item-details">
                  <h3>{item.itemName}</h3>
                  <p>₱{Number(item.price).toFixed(2)} each</p>
                  <strong>₱{(item.price * item.quantity).toFixed(2)}</strong>
                </div>

                <div className="cart-item-actions">
                  <div className="quantity-control">
                    <button onClick={() => decreaseQuantity(item.menuItemId)}>
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => increaseQuantity(item.menuItemId)}>
                      +
                    </button>
                  </div>

                  <button
                    className="remove-cart-item"
                    onClick={() => removeFromCart(item.menuItemId)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="cart-summary card">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Total Items</span>
              <strong>{totalItems}</strong>
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>₱{subtotal.toFixed(2)}</strong>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <strong>₱{subtotal.toFixed(2)}</strong>
            </div>

            <Button onClick={() => navigate("/checkout")}>
              Proceed to Checkout
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}

export default CartPage;
