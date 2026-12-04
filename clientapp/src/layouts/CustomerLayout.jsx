import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LogoutButton from '../components/common/LogoutButton';

function CustomerLayout() {
  const { user } = useAuth();

  return (
    <div className="customer-layout">
      <header className="customer-navbar">
        <Link to="/" className="restaurant-brand">
          <span className="brand-name">Dobol John's</span>
          <span className="brand-subtitle">Lomi House</span>
        </Link>

        <nav className="customer-navigation">
          <Link to="/">Menu</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/profile">My Account</Link>
        </nav>

        <div className="customer-user">
          <span>
            Hello, {user?.firstName || 'Customer'}!
          </span>
          <LogoutButton />
        </div>
      </header>

      <main className="customer-content">
        <Outlet />
      </main>

      <footer className="customer-footer">
        <p>© {new Date().getFullYear()} Dobol John's Lomi House</p>
        <p>Serving delicious lomi with love.</p>
      </footer>
    </div>
  );
}

export default CustomerLayout;