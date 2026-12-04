import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getCategories } from "../../services/categoryService";
import { getAvailableMenuItems } from "../../services/menuService";
import { createOrder } from "../../services/orderService";
import { createPayment } from "../../services/paymentService";

function PosPage() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("1");
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [processingError, setProcessingError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);
  const [orderConfirmation, setOrderConfirmation] = useState(null);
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

  async function handleSubmitOrder() {
    if (isProcessing || cartItems.length === 0) return;

    setProcessingError("");
    setSuccessMessage("");

    const customerName = customerDetails.customerName.trim();
    const customerPhone = customerDetails.customerPhone.trim();

    if (customerName.length < 2) {
      setProcessingError("Please enter a valid customer name.");
      return;
    }

    if (!/^(09\d{9}|639\d{9}|\+639\d{9})$/.test(customerPhone)) {
      setProcessingError("Please enter a valid Philippine mobile number.");
      return;
    }

    setIsProcessing(true);

    try {
      let order = createdOrder;

      if (!order) {
        const orderPayload = {
          customerName,
          customerPhone,
          customerAddress: null,
          orderType: customerDetails.orderType === "DineIn" ? 1 : 2,
          notes: customerDetails.notes.trim() || null,
          items: cartItems.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
          })),
        };

        order = await createOrder(orderPayload);
        setCreatedOrder(order);
      }

      const paymentPayload = {
        orderId: order.orderId,
        method: Number(paymentMethod),
        referenceNumber: null,
      };

      const payment = await createPayment(paymentPayload);

      setOrderConfirmation({ order, payment });
      setSuccessMessage(
        `Order ${order.orderNumber} was successfully created and payment was recorded.`,
      );

      setCartItems([]);
      setCreatedOrder(null);

      setCustomerDetails({
        customerName: "",
        customerPhone: "",
        orderType: "DineIn",
        notes: "",
      });

      setPaymentMethod("1");
    } catch (error) {
      setProcessingError(
        error.message || "Unable to process the order. Please try again.",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  function formatOrderType(orderType) {
    const types = {
      1: "Dine-in",
      2: "Pickup",
      3: "Delivery",
      DineIn: "Dine-in",
      Pickup: "Pickup",
      Delivery: "Delivery",
    };

    return types[orderType] || "Unknown";
  }

  if (orderConfirmation) {
  const { order, payment } = orderConfirmation;

  return (
    <div className="page-container">
      <div className="card checkout-card">
        <div className="receipt-header">
          <h1 className="page-title">Dobol John's Lomi House</h1>
          <p>Order Receipt</p>
          <h2>Order Completed!</h2>
        </div>

        <div className="receipt-details">
          <div className="summary-row">
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>

          <div className="summary-row">
            <span>Customer</span>
            <strong>{order.customerName}</strong>
          </div>

          <div className="summary-row">
            <span>Mobile Number</span>
            <strong>{order.customerPhone}</strong>
          </div>

          <div className="summary-row">
            <span>Order Type</span>
            <strong>{formatOrderType(order.orderType)}</strong>
          </div>

          <div className="summary-row">
            <span>Order Date</span>
            <strong>
              {new Date(order.createdDate).toLocaleString("en-PH")}
            </strong>
          </div>
        </div>

        <div className="receipt-payment">
          <h3>Payment Information</h3>

          <div className="summary-row">
            <span>Payment Method</span>
            <strong>{payment.method}</strong>
          </div>

          <div className="summary-row">
            <span>Payment Status</span>
            <strong>{payment.status}</strong>
          </div>
        </div>

        <div className="summary-total">
          <span>Total Amount</span>
          <strong>
            ₱{Number(order.totalAmount).toFixed(2)}
          </strong>
        </div>

        <div className="receipt-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => window.print()}
          >
            Print Receipt
          </button>

          <button
            type="button"
            className="accent-button"
            onClick={() => {
              setOrderConfirmation(null);
              setSuccessMessage("");
              setProcessingError("");
            }}
          >
            New Order
          </button>
        </div>

        <p className="receipt-thank-you">
          Thank you for ordering at Dobol John's Lomi House!
        </p>
      </div>
    </div>
  );
}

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

            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            {processingError && (
              <div className="error-message">{processingError}</div>
            )}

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
              <label htmlFor="paymentMethod">Payment Method</label>
              <select
                id="paymentMethod"
                className="form-control"
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
              >
                <option value="1">Cash</option>
                <option value="2">GCash</option>
                <option value="3">Bank Transfer</option>
              </select>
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
            <button
              type="button"
              className="primary-button"
              onClick={handleSubmitOrder}
              disabled={isProcessing || cartItems.length === 0}
            >
              {isProcessing ? "Processing Order..." : "Process Order"}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

export default PosPage;
