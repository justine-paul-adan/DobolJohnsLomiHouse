import { useEffect, useState } from "react";
import { getCategories } from "./services/categoryService";
import { getAvailableMenuItems } from "./services/menuService";
import MenuItemCard from "./components/MenuItemCard";
import Cart from "./components/Cart";
import { useCart } from "./context/CartContext";
import Checkout from "./components/Checkout";
import OrderTracking from "./components/OrderTracking";
import "./App.css";

function App() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { totalItems } = useCart();
  const [searchTerm, setSearchTerm] = useState("");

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
        console.error(error);
        setError("Unable to load menu.");
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  const filteredMenuItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategoryId === null || item.categoryId === selectedCategoryId;

    const matchesSearch = item.itemName
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return <p>Loading menu...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Dobol John's Lomi House</h1>
        <p>Order your favorite food online.</p>

        <div className="cart-count">
          🛒 Cart: {totalItems} {totalItems === 1 ? "item" : "items"}
        </div>
      </header>

      <div className="categories">
        <button
          className={`category-button ${
            selectedCategoryId === null ? "active" : ""
          }`}
          onClick={() => setSelectedCategoryId(null)}
        >
          All
        </button>

        {categories
          .filter((category) => category.isActive)
          .map((category) => (
            <button
              key={category.categoryId}
              className={`category-button ${
                selectedCategoryId === category.categoryId ? "active" : ""
              }`}
              onClick={() => setSelectedCategoryId(category.categoryId)}
            >
              {category.categoryName}
            </button>
          ))}
      </div>

      <section className="menu-section">
        <h2>Menu</h2>

        <div className="menu-search">
          <input
            type="search"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search menu items"
          />
        </div>

        {filteredMenuItems.length === 0 ? (
          <p>
            {searchTerm.trim()
              ? `No menu items found for "${searchTerm}".`
              : "No menu items available in this category."}
          </p>
        ) : (
          <div className="menu-grid">
            {filteredMenuItems.map((item) => (
              <MenuItemCard key={item.menuItemId} item={item} />
            ))}
          </div>
        )}
      </section>

      <Cart />

      <Checkout />

      <OrderTracking />
    </div>
  );
}

export default App;
