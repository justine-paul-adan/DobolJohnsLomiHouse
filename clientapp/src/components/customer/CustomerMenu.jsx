
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ChefHat,
  Utensils,
  Soup,
  Star,
  ShoppingCart,
  RefreshCw,
} from "lucide-react";

import { getAvailableMenuItems } from "../../services/menuService.js";
import { getCategories } from "../../services/categoryService.js";
import { useCart } from "../../context/CartContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function CustomerMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Tracks images that failed to load.
  const [failedImages, setFailedImages] = useState([]);

  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  async function loadMenuData() {
    try {
      setIsLoading(true);
      setError("");

      const [menuResponse, categoryResponse] = await Promise.all([
        getAvailableMenuItems(),
        getCategories(),
      ]);

      setMenuItems(Array.isArray(menuResponse) ? menuResponse : []);
      setCategories(
        Array.isArray(categoryResponse)
          ? categoryResponse.filter((category) => category.isActive)
          : [],
      );

      // Reset failed image tracking when menu data reloads.
      setFailedImages([]);
    } catch (err) {
      setError(err.message || "Unable to load the menu. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadMenuData();
  }, []);

  const filteredMenuItems = useMemo(() => {
    if (selectedCategory === "all") {
      return menuItems;
    }

    return menuItems.filter(
      (item) => item.categoryId === Number(selectedCategory),
    );
  }, [menuItems, selectedCategory]);

  function formatPrice(price) {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(price);
  }

  function getCategoryIcon(categoryName) {
    const name = categoryName.toLowerCase();

    if (name.includes("lomi") || name.includes("pancit")) {
      return <Soup size={20} />;
    }

    return <Star size={19} fill="currentColor" />;
  }

  function handleAddToCart(item) {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: location,
          pendingCartItem: item,
        },
      });

      return;
    }

    addToCart(item);
  }

  function handleImageError(menuItemId) {
    setFailedImages((previous) =>
      previous.includes(menuItemId)
        ? previous
        : [...previous, menuItemId],
    );
  }

  useEffect(() => {
    if (location.pathname === "/" && location.hash === "#order-menu") {
      requestAnimationFrame(() => {
        document.getElementById("order-menu")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.pathname, location.hash]);

  return (
    <section
      className="customer-menu"
      id="order-menu"
      style={{ scrollMarginTop: "110px" }}
    >
      <div className="container">
        <div className="customer-menu-header">
          <div className="customer-menu-heading">
            <ChefHat className="customer-menu-heading-icon" size={45} />

            <div>
              <h2>Our Menu</h2>
              <p>Discover your favorite dishes from Dobol John's Lomi House.</p>
            </div>
          </div>

          {!isLoading && !error && (
            <div className="customer-menu-categories">
              <button
                type="button"
                className={selectedCategory === "all" ? "active" : ""}
                onClick={() => setSelectedCategory("all")}
              >
                <Utensils size={19} />
                <span>All</span>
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
                  {getCategoryIcon(category.categoryName)}
                  <span>{category.categoryName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading && (
          <div className="customer-menu-status">
            <div className="customer-menu-loader" />
            <p>Loading our menu...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="customer-menu-status customer-menu-error">
            <AlertCircle size={32} />
            <h3>Unable to load the menu</h3>
            <p>{error}</p>

            <button type="button" onClick={loadMenuData}>
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !error && filteredMenuItems.length === 0 && (
          <div className="customer-menu-status">
            <Utensils size={34} />
            <h3>No menu items found</h3>
            <p>There are currently no available items in this category.</p>
          </div>
        )}

        {!isLoading && !error && filteredMenuItems.length > 0 && (
          <div className="customer-menu-grid">
            {filteredMenuItems.map((item) => {
              const hasImage =
                Boolean(item.imageUrl) &&
                !failedImages.includes(item.menuItemId);

              return (
                <article
                  className="customer-menu-card"
                  key={item.menuItemId}
                >
                  <div className="customer-menu-card-image">
                    {hasImage ? (
                      <img
                        src={item.imageUrl}
                        alt={item.itemName}
                        loading="lazy"
                        onError={() => handleImageError(item.menuItemId)}
                      />
                    ) : (
                      <div className="customer-menu-image-placeholder">
                        <Utensils size={42} />
                      </div>
                    )}
                  </div>

                  <div className="customer-menu-card-content">
                    <h3>{item.itemName}</h3>

                    <p>
                      {item.description ||
                        "Prepared fresh and served with care."}
                    </p>

                    <span className="customer-menu-card-price">
                      {formatPrice(item.price)}
                    </span>

                    <button
                      type="button"
                      className="customer-menu-add-button"
                      onClick={() => handleAddToCart(item)}
                    >
                      <ShoppingCart size={18} />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default CustomerMenu;
