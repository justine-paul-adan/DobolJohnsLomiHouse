import { useEffect, useState } from "react";
import { getCategories } from "./services/categoryService";
import { getAvailableMenuItems } from "./services/menuService";
import MenuItemCard from "./components/MenuItemCard";
import Cart from './components/Cart';
import { useCart } from './context/CartContext';
import Checkout from './components/Checkout';
import OrderTracking from './components/OrderTracking';
import './App.css';

function App() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { totalItems } = useCart();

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

  const filteredMenuItems =
    selectedCategoryId === null
      ? menuItems
      : menuItems.filter((item) => item.categoryId === selectedCategoryId);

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
    🛒 Cart: {totalItems} {totalItems === 1 ? 'item' : 'items'}
  </div>
</header>

    <div className="categories">
      <button
        className={`category-button ${
          selectedCategoryId === null ? 'active' : ''
        }`}
        onClick={() => setSelectedCategoryId(null)}
      >
        All
      </button>

      {categories
        .filter(category => category.isActive)
        .map(category => (
          <button
            key={category.categoryId}
            className={`category-button ${
              selectedCategoryId === category.categoryId ? 'active' : ''
            }`}
            onClick={() => setSelectedCategoryId(category.categoryId)}
          >
            {category.categoryName}
          </button>
        ))}
    </div>

    <section className="menu-section">
      <h2>Menu</h2>

      {filteredMenuItems.length === 0 ? (
        <p>No menu items available.</p>
      ) : (
        <div className="menu-grid">
          {filteredMenuItems.map(item => (
            <MenuItemCard
              key={item.menuItemId}
              item={item}
            />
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
