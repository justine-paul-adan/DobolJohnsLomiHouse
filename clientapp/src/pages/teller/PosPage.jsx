import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getCategories } from "../../services/categoryService";
import { getAvailableMenuItems } from "../../services/menuService";

function PosPage() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [cartItems, setCartItems] = useState([]);

  const [customerDetails, setCustomerDetails] = useState({
    customerName: "",
    customerPhone: "",
    orderType: "DineIn",
    notes: "",
  });
  useEffect(() => {
    async function loadMenu() {
      try {
        const [categoryData, menuData] = await Promise.all([
          getCategories(),
          getAvailableMenuItems(),
        ]);

        setCategories(categoryData);
        setMenuItems(menuData);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load menu.");
      } finally {
        setIsLoading(false);
      }
    }

    loadMenu();
  }, []);

  const filteredItems =
    selectedCategory === "all"
      ? menuItems
      : menuItems.filter(
          (item) => item.categoryId === Number(selectedCategory),
        );

  function addToCart(item) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (cartItem) => cartItem.menuItemId === item.menuItemId,
      );

      if (existingItem) {
        return currentItems.map((cartItem) =>
          cartItem.menuItemId === item.menuItemId
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        );
      }

      return [
        ...currentItems,
        {
          menuItemId: item.menuItemId,
          itemName: item.itemName,
          price: item.price,
          quantity: 1,
        },
      ];
    });
  }

  function updateQuantity(menuItemId, change) {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.menuItemId === menuItemId
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(menuItemId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.menuItemId !== menuItemId),
    );
  }

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0,
  );

  return (
    <div className="page-container">
      <PageHeader
        title="Walk-in POS"
        description="Create and process counter orders for walk-in customers."
      />

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {isLoading && <p>Loading menu...</p>}

      {!isLoading && !errorMessage && (
        <div className="pos-layout">
          <section className="pos-menu">
            <div className="category-filters">
              <button
                type="button"
                className={selectedCategory === "all" ? "active" : ""}
                onClick={() => setSelectedCategory("all")}
              >
                All Items
              </button>

              {categories.map((category) => (
                <button
                  type="button"
                  key={category.categoryId}
                  className={
                    selectedCategory === String(category.categoryId)
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setSelectedCategory(String(category.categoryId))
                  }
                >
                  {category.categoryName}
                </button>
              ))}
            </div>

            {filteredItems.length === 0 ? (
              <div className="card">
                <p>No available menu items found.</p>
              </div>
            ) : (
              <div className="menu-grid">
                {filteredItems.map((item) => (
                  <div className="menu-card" key={item.menuItemId}>
                    <img
                      src={item.imageUrl || "/placeholder-food.png"}
                      alt={item.itemName}
                      className="menu-card-image"
                    />

                    <div className="menu-card-content">
                      <h3>{item.itemName}</h3>
                      <p>{item.description}</p>
                      <strong>₱{Number(item.price).toFixed(2)}</strong>

                      <button
                        type="button"
                        className="primary-button add-to-cart-button"
                        onClick={() => addToCart(item)}
                      >
                        Add to Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="card pos-cart">
            <h2>Current Order</h2>

            <div className="pos-customer-form">
              <h3>Customer Information</h3>

              <label htmlFor="customerName">Customer Name</label>
              <input
                id="customerName"
                type="text"
                className="form-control"
                placeholder="Enter customer name"
                value={customerDetails.customerName}
                onChange={(event) =>
                  setCustomerDetails({
                    ...customerDetails,
                    customerName: event.target.value,
                  })
                }
              />

              <label htmlFor="customerPhone">Mobile Number</label>
              <input
                id="customerPhone"
                type="tel"
                className="form-control"
                placeholder="09XXXXXXXXX"
                value={customerDetails.customerPhone}
                onChange={(event) =>
                  setCustomerDetails({
                    ...customerDetails,
                    customerPhone: event.target.value,
                  })
                }
              />

              <label htmlFor="orderType">Order Type</label>
              <select
                id="orderType"
                className="form-control"
                value={customerDetails.orderType}
                onChange={(event) =>
                  setCustomerDetails({
                    ...customerDetails,
                    orderType: event.target.value,
                  })
                }
              >
                <option value="DineIn">Dine-in</option>
                <option value="Pickup">Pickup</option>
              </select>

              <label htmlFor="orderNotes">Order Notes</label>
              <textarea
                id="orderNotes"
                className="form-control"
                placeholder="Special instructions (optional)"
                value={customerDetails.notes}
                onChange={(event) =>
                  setCustomerDetails({
                    ...customerDetails,
                    notes: event.target.value,
                  })
                }
              />
            </div>

            {cartItems.length === 0 ? (
              <p>No items added yet.</p>
            ) : (
              <div className="pos-cart-items">
                {cartItems.map((item) => (
                  <div className="pos-cart-item" key={item.menuItemId}>
                    <div>
                      <strong>{item.itemName}</strong>
                      <p>₱{Number(item.price).toFixed(2)} each</p>
                    </div>

                    <div className="pos-cart-actions">
                      <div className="quantity-control">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.menuItemId, -1)}
                        >
                          -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => updateQuantity(item.menuItemId, 1)}
                        >
                          +
                        </button>
                      </div>

                      <strong>
                        ₱{(Number(item.price) * item.quantity).toFixed(2)}
                      </strong>

                      <button
                        type="button"
                        className="remove-cart-item"
                        onClick={() => removeFromCart(item.menuItemId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="summary-total">
              <span>Total</span>
              <strong>₱{cartTotal.toFixed(2)}</strong>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default PosPage;
