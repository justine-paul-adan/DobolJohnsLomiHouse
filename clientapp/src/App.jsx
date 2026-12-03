import { useEffect, useState } from "react";
import { getCategories } from "./services/categoryService";
import { getAvailableMenuItems } from "./services/menuService";
import MenuItemCard from "./components/MenuItemCard";

function App() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    <div>
      <h1>Dobol John's Lomi House</h1>

      <h2>Categories</h2>

      <div>
        <button onClick={() => setSelectedCategoryId(null)}>All</button>

        {categories
          .filter((category) => category.isActive)
          .map((category) => (
            <button
              key={category.categoryId}
              onClick={() => setSelectedCategoryId(category.categoryId)}
            >
              {category.categoryName}
            </button>
          ))}
      </div>

      <h2>Menu</h2>

      {filteredMenuItems.length === 0 ? (
        <p>No menu items available.</p>
      ) : (
        <div>
          {filteredMenuItems.map((item) => (
            <MenuItemCard key={item.menuItemId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
