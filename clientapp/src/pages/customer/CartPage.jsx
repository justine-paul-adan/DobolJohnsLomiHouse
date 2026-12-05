import { ShoppingCart, Utensils, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";

function CartPage() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    subtotal,
  } = useCart();

  function formatPrice(price) {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(price);
  }

  return (
    <section className="customer-cart-page">
      <div className="container">
        <div className="customer-cart-heading">
          <div className="customer-cart-heading-icon">
            <ShoppingCart size={42} />
          </div>

          <div>
            <h1>My Shopping Cart</h1>
            <p>Review your selected items before checkout.</p>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="customer-cart-empty">
            <ShoppingCart size={55} />
            <h2>Your cart is empty</h2>
            <p>You haven't added any menu items yet.</p>

            <Link to="/#menu" className="customer-cart-continue">
              Continue Ordering
            </Link>
          </div>
        ) : (
          <div className="customer-cart-content">
            <div className="customer-cart-items">
              {cartItems.map((item) => (
                <article className="customer-cart-item" key={item.menuItemId}>
                  <div className="customer-cart-item-image">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.itemName}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                          event.currentTarget.nextElementSibling.style.display =
                            "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className="customer-cart-image-placeholder"
                      style={{
                        display: item.imageUrl ? "none" : "flex",
                      }}
                    >
                      <Utensils size={32} />
                    </div>
                  </div>

                  <div className="customer-cart-item-details">
                    <h3>{item.itemName}</h3>
                    <p>{item.description}</p>
                    <strong>{formatPrice(item.price)}</strong>
                  </div>

                  <div className="customer-cart-item-actions">
                    <div className="customer-cart-quantity">
                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item.menuItemId)}
                        aria-label={`Decrease ${item.itemName} quantity`}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(item.menuItemId)}
                        aria-label={`Increase ${item.itemName} quantity`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="customer-cart-remove"
                      onClick={() => removeFromCart(item.menuItemId)}
                      aria-label={`Remove ${item.itemName} from cart`}
                    >
                      <Trash2 size={15} />
                      <span>Remove</span>
                    </button>
                  </div>
                </article>
              ))}

              <Link to="/#menu" className="customer-cart-continue">
                ← Continue Ordering
              </Link>
            </div>

            <aside className="customer-cart-summary">
              <h2>
                <ShoppingCart size={20} />
                Order Summary
              </h2>

              <div className="customer-cart-summary-items">
                {cartItems.map((item) => (
                  <div
                    className="customer-cart-summary-item"
                    key={item.menuItemId}
                  >
                    <span>
                      {item.itemName} × {item.quantity}
                    </span>
                    <strong>
                      {formatPrice(Number(item.price) * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="customer-cart-summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="customer-cart-summary-row">
                <span>Delivery Fee</span>
                <strong>{formatPrice(0)}</strong>
              </div>

              <div className="customer-cart-summary-total">
                <span>Total Amount</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <button type="button" className="customer-cart-checkout" disabled>
                Proceed to Checkout →
              </button>

              <p className="customer-cart-checkout-note">
                Checkout will be available in a later step.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}

export default CartPage;
