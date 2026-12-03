import { useEffect, useState } from 'react';
import { getAvailableMenuItems } from './services/menuService';

function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadMenuItems() {
      try {
        const data = await getAvailableMenuItems();
        setMenuItems(data);
      } catch (error) {
        console.error(error);
        setError('Unable to load menu items.');
      } finally {
        setLoading(false);
      }
    }

    loadMenuItems();
  }, []);

  if (loading) {
    return <p>Loading menu...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div>
      <h1>Dobol John's Lomi House</h1>

      <h2>Menu</h2>

      {menuItems.length === 0 ? (
        <p>No menu items available.</p>
      ) : (
        <ul>
          {menuItems.map(item => (
            <li key={item.menuItemId}>
              <strong>{item.itemName}</strong>
              {' - '}
              ₱{item.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;