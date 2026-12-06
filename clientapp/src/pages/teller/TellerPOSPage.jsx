import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  RefreshCw,
  Utensils,
  ClipboardList,
  UserRound,
  Phone,
  MapPin,
  FileText,
  X,
  CheckCircle,
} from "lucide-react";

import { getAvailableMenuItems } from "../../services/menuService";
import { getCategories } from "../../services/categoryService";
import { apiPost } from "../../services/api";
import { useNavigate } from "react-router-dom";

function TellerPOSPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [orderType, setOrderType] = useState("1");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    loadPOSData();
  }, []);

  async function loadPOSData() {
    try {
      setLoading(true);
      setError("");

      const [menuResponse, categoryResponse] = await Promise.all([
        getAvailableMenuItems(),
        getCategories(),
      ]);

      setMenuItems(Array.isArray(menuResponse) ? menuResponse : []);
      setCategories(Array.isArray(categoryResponse) ? categoryResponse : []);
    } catch (err) {
      console.error("Failed to load POS data:", err);
      setError("Unable to load menu items. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch =
        item.itemName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.itemCode?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        String(item.categoryId) === selectedCategory;

      return matchesSearch && matchesCategory && item.isAvailable;
    });
  }, [menuItems, searchTerm, selectedCategory]);

  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  const deliveryFee = orderType === "3" ? 60 : 0;

  const totalAmount = subtotal + deliveryFee;

  function addToCart(menuItem) {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.menuItemId === menuItem.menuItemId,
      );

      if (existingItem) {
        return currentCart.map((item) =>
          item.menuItemId === menuItem.menuItemId
            ? { ...item, quantity: Math.min(item.quantity + 1, 100) }
            : item,
        );
      }

      return [
        ...currentCart,
        {
          menuItemId: menuItem.menuItemId,
          itemName: menuItem.itemName,
          itemCode: menuItem.itemCode,
          price: Number(menuItem.price),
          imageUrl: menuItem.imageUrl,
          quantity: 1,
        },
      ];
    });
  }

  function updateQuantity(menuItemId, change) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.menuItemId === menuItemId
            ? {
                ...item,
                quantity: Math.max(0, Math.min(100, item.quantity + change)),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(menuItemId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.menuItemId !== menuItemId),
    );
  }

  function resetOrder() {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setOrderType("1");
    setNotes("");
    setError("");
    setSuccessOrder(null);
  }

  async function handlePlaceOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
      setError("Please add at least one menu item.");
      return;
    }

    if (!customerName.trim()) {
      setError("Please enter the customer's name.");
      return;
    }

    if (orderType !== "1" && !customerPhone.trim()) {
      setError("Please enter the customer's phone number.");
      return;
    }

    if (orderType === "3" && !customerAddress.trim()) {
      setError("Delivery orders require a customer address.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: orderType === "3" ? customerAddress.trim() : null,
        orderType: Number(orderType),
        notes: notes.trim() || null,
        items: cart.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
        })),
      };

      const response = await apiPost("/api/Orders", payload);

      if (!response?.orderId) {
        throw new Error(
          "Order was created, but its details could not be retrieved.",
        );
      }

      navigate("/teller/payments", {
        state: {
          newOrder: response,
        },
      });
    } catch (err) {
      console.error("Failed to create order:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to place the order. Please check the details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString("en-PH", {
      style: "currency",
      currency: "PHP",
    });
  }

  return (
    <div className="teller-pos-page">
      <div className="teller-pos-heading">
        <div>
          <div className="teller-pos-title">
            <Utensils size={25} />
            <h1>Walk-in POS</h1>
          </div>
          <p>Create and process customer orders at the counter.</p>
        </div>

        <button
          type="button"
          className="teller-pos-refresh"
          onClick={loadPOSData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh Menu
        </button>
      </div>

      {error && (
        <div className="teller-pos-alert teller-pos-alert-error">
          {error}
          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {successOrder && (
        <div className="teller-pos-success">
          <CheckCircle size={20} />
          <div>
            <strong>Order created successfully!</strong>
            <span>Order Number: {successOrder.orderNumber}</span>
          </div>
          <button type="button" onClick={() => setSuccessOrder(null)}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="teller-pos-layout">
        <section className="teller-pos-menu-section">
          <div className="teller-pos-menu-toolbar">
            <div className="teller-pos-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="teller-pos-categories">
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
          </div>

          {loading ? (
            <div className="teller-pos-empty">Loading menu items...</div>
          ) : filteredMenuItems.length === 0 ? (
            <div className="teller-pos-empty">
              <Utensils size={35} />
              <h3>No menu items found</h3>
              <p>Try another search or category.</p>
            </div>
          ) : (
            <div className="teller-pos-menu-grid">
              {filteredMenuItems.map((item) => (
                <article className="teller-pos-menu-card" key={item.menuItemId}>
                  <div className="teller-pos-menu-image">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.itemName} />
                    ) : (
                      <Utensils size={35} />
                    )}
                  </div>

                  <div className="teller-pos-menu-info">
                    <span className="teller-pos-menu-category">
                      {item.categoryName}
                    </span>

                    <h3>{item.itemName}</h3>

                    <p>{item.description || "No description available."}</p>

                    <div className="teller-pos-menu-bottom">
                      <strong>{formatCurrency(item.price)}</strong>

                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        title="Add to cart"
                      >
                        <Plus size={17} />
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="teller-pos-cart-section">
          <div className="teller-pos-cart-header">
            <div>
              <ShoppingCart size={21} />
              <h2>Current Order</h2>
            </div>
            <span>
              {cart.reduce((sum, item) => sum + item.quantity, 0)} items
            </span>
          </div>

          <div className="teller-pos-cart-items">
            {cart.length === 0 ? (
              <div className="teller-pos-cart-empty">
                <ShoppingCart size={35} />
                <p>Your cart is empty.</p>
                <span>Select menu items to start an order.</span>
              </div>
            ) : (
              cart.map((item) => (
                <div className="teller-pos-cart-item" key={item.menuItemId}>
                  <div className="teller-pos-cart-item-info">
                    <strong>{item.itemName}</strong>
                    <span>{formatCurrency(item.price)}</span>
                  </div>

                  <div className="teller-pos-cart-item-actions">
                    <div className="teller-pos-quantity">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.menuItemId, -1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        disabled={item.quantity >= 100}
                        onClick={() => updateQuantity(item.menuItemId, 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <strong>
                      {formatCurrency(item.price * item.quantity)}
                    </strong>

                    <button
                      type="button"
                      className="teller-pos-remove"
                      onClick={() => removeFromCart(item.menuItemId)}
                      title="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form className="teller-pos-checkout" onSubmit={handlePlaceOrder}>
            <div className="teller-pos-section-title">
              <ClipboardList size={18} />
              <h3>Order Details</h3>
            </div>

            <label>
              <span>
                <UserRound size={14} /> Customer Name
              </span>
              <input
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Enter customer name"
                maxLength={150}
                required
              />
            </label>

            <label>
              <span>
                <Phone size={14} /> Phone Number
              </span>
              <input
                type="tel"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder={
                  orderType === "1" ? "Optional for dine-in" : "09XXXXXXXXX"
                }
                required={orderType !== "1"}
              />
            </label>

            <label>
              <span>Order Type</span>
              <select
                value={orderType}
                onChange={(event) => setOrderType(event.target.value)}
              >
                <option value="1">Dine In</option>
                <option value="2">Pickup</option>
                <option value="3">Delivery</option>
              </select>
            </label>

            {orderType === "3" && (
              <label>
                <span>
                  <MapPin size={14} /> Delivery Address
                </span>
                <textarea
                  value={customerAddress}
                  onChange={(event) => setCustomerAddress(event.target.value)}
                  placeholder="Enter delivery address"
                  maxLength={500}
                  required
                />
              </label>
            )}

            <label>
              <span>
                <FileText size={14} /> Notes (Optional)
              </span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Special instructions..."
                maxLength={1000}
                rows={2}
              />
            </label>

            <div className="teller-pos-total">
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>

              <div>
                <span>Delivery Fee</span>
                <strong>{formatCurrency(deliveryFee)}</strong>
              </div>

              <div className="teller-pos-grand-total">
                <span>Total Amount</span>
                <strong>{formatCurrency(totalAmount)}</strong>
              </div>
            </div>

            <button
              type="submit"
              className="teller-pos-place-order"
              disabled={submitting || cart.length === 0}
            >
              {submitting ? "Processing..." : "Place Order"}
            </button>

            <button
              type="button"
              className="teller-pos-clear-cart"
              onClick={resetOrder}
              disabled={submitting || cart.length === 0}
            >
              Clear Order
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}

export default TellerPOSPage;
