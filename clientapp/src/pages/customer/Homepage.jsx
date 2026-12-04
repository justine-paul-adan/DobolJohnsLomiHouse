import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getAvailableMenuItems } from "../../services/menuService";
import { getCategories } from "../../services/categoryService";
import { useCart } from "../../context/CartContext";

function HomePage() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadMenu() {
      try {
        setLoading(true);
        setError("");

        const [categoryData, menuData] = await Promise.all([
          getCategories(),
          getAvailableMenuItems(),
        ]);

        setCategories(categoryData);
        setMenuItems(menuData);
      } catch (err) {
        setError(err.message || "Unable to load the menu.");
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  const filteredMenuItems =
    selectedCategory === "all"
      ? menuItems
      : menuItems.filter((item) => item.categoryId === selectedCategory);

  return (
    <div>
      <section className="customer-hero">
        <div className="customer-hero-content">
          <span className="hero-label">WELCOME TO DOBOL JOHN'S</span>

          <h1>
            Comfort Food,
            <br />
            Made with Love.
          </h1>

          <p>
            Enjoy delicious lomi and your favorite Filipino comfort food,
            freshly prepared for you.
          </p>

          <a href="#menu" className="hero-button">
            Explore Our Menu
          </a>
        </div>
      </section>

      <section id="menu" className="menu-section">
        <div className="page-container">
          <PageHeader
            title="Our Menu"
            description="Discover your favorite dishes from Dobol John's Lomi House."
          />

          {loading && <p>Loading menu...</p>}

          {error && <div className="error-message">{error}</div>}

          {!loading && !error && (
            <>
              <div className="category-filters">
                <button
                  className={selectedCategory === "all" ? "active" : ""}
                  onClick={() => setSelectedCategory("all")}
                >
                  All
                </button>

                {categories.map((category) => (
                  <button
                    key={category.categoryId}
                    className={
                      selectedCategory === category.categoryId ? "active" : ""
                    }
                    onClick={() => setSelectedCategory(category.categoryId)}
                  >
                    {category.categoryName}
                  </button>
                ))}
              </div>

              <div className="menu-grid">
                {filteredMenuItems.map((item) => (
                  <article className="menu-card" key={item.menuItemId}>
                    <div className="menu-card-image">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.menuItemName} />
                      ) : (
                        <span>No image available</span>
                      )}
                    </div>

                    <div className="menu-card-content">
                      <h3>{item.menuItemName}</h3>
                      <p>{item.description}</p>

                      <strong>₱{Number(item.price).toFixed(2)}</strong>

                      <button
                        className="primary-button add-to-cart-button"
                        onClick={() => addToCart(item)}
                        disabled={!item.isAvailable}
                      >
                        {item.isAvailable ? "Add to Cart" : "Unavailable"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {filteredMenuItems.length === 0 && (
                <p>No menu items found in this category.</p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
