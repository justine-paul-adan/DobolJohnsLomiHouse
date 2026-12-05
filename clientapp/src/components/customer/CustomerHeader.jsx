
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  UtensilsCrossed,
  ShoppingCart,
  UserRound,
  UserRoundPlus,
  Menu,
  X,
} from 'lucide-react';

import { useCart } from '../../context/CartContext.jsx';
import restaurantLogo from '../../assets/logo.webp';

function CustomerHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems } = useCart();

  const closeMenu = () => setIsMenuOpen(false);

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

        <nav className={`customer-navigation ${isMenuOpen ? 'is-open' : ''}`}>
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
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </span>
            <span>Cart</span>
          </Link>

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
        </nav>
      </div>

      <div className="customer-header-accent" />
    </header>
  );
}

export default CustomerHeader;
