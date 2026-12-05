import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Home,
  UtensilsCrossed,
  ShoppingCart,
  UserRound,
  UserRoundPlus,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useCart } from "../../context/CartContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import restaurantLogo from "../../assets/logo.webp";

function CustomerHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { totalItems } = useCart();
  const { user, isAuthenticated, loading, logout } = useAuth();

  const navigate = useNavigate();

  const closeMenu = () => setIsMenuOpen(false);

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  return (
    <header className="customer-header">
      <div className="customer-header-inner">
        <Link to="/" className="customer-brand" onClick={closeMenu}>
          <img
            src={restaurantLogo}
            alt="Dobol John's Lomi House"
            className="customer-brand-logo"
          />

          <div className="customer-brand-text">
            <span className="customer-brand-name">DOBOL JOHN'S</span>
            <span className="customer-brand-subtitle">LOMI HOUSE</span>
          </div>
        </Link>

        <button
          type="button"
          className="customer-menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

        <nav className={`customer-navigation ${isMenuOpen ? "is-open" : ""}`}>
          <Link to="/" className="active" onClick={closeMenu}>
            <Home size={17} />
            <span>Home</span>
          </Link>

          <Link to="/#menu" onClick={closeMenu}>
            <UtensilsCrossed size={17} />
            <span>Menu</span>
          </Link>

          <Link to="/cart" className="customer-cart-link" onClick={closeMenu}>
            <span className="customer-cart-icon">
              <ShoppingCart size={19} />
              {totalItems > 0 && (
                <span className="customer-cart-count">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </span>
            <span>Cart</span>
          </Link>

          {!loading && (
            <>
              {isAuthenticated ? (
                <>
                  <span className="customer-user-name">
                    Hello, {user?.firstName}!
                  </span>

                  <Link
                    to="/"
                    onClick={handleLogout}
                    className="customer-logout-link"
                  >
                    <LogOut size={17} />
                    <span>Logout</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu}>
                    <UserRound size={17} />
                    <span>Login</span>
                  </Link>

                  <Link
                    to="/register"
                    className="customer-register-link"
                    onClick={closeMenu}
                  >
                    <UserRoundPlus size={17} />
                    <span>Register</span>
                  </Link>
                </>
              )}
            </>
          )}
        </nav>
      </div>

      <div className="customer-header-accent" />
    </header>
  );
}

export default CustomerHeader;
