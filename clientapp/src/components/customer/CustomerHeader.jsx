
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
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
  const [activeSection, setActiveSection] = useState("home");

  const { totalItems } = useCart();
  const { user, isAuthenticated, loading, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setIsMenuOpen(false);

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection("");
      return;
    }

    function updateActiveSection() {
      const menuSection = document.getElementById("order-menu");
      const header = document.querySelector(".customer-header");

      if (!menuSection) {
        setActiveSection("home");
        return;
      }

      const headerHeight = header?.offsetHeight || 0;
      const menuPosition =
        menuSection.getBoundingClientRect().top + window.scrollY;

      if (window.scrollY + headerHeight >= menuPosition - 20) {
        setActiveSection("menu");
      } else {
        setActiveSection("home");

        if (window.location.hash === "#order-menu") {
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
          );
        }
      }
    }

    updateActiveSection();

    window.addEventListener("scroll", updateActiveSection, {
      passive: true,
    });

    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [location.pathname, location.hash]);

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
          <Link
            to="/"
            className={activeSection === "home" ? "active" : ""}
            onClick={closeMenu}
          >
            <Home size={17} />
            <span>Home</span>
          </Link>

          <Link
            to="/#order-menu"
            className={activeSection === "menu" ? "active" : ""}
            onClick={closeMenu}
          >
            <UtensilsCrossed size={17} />
            <span>Menu</span>
          </Link>

          <NavLink
            to="/cart"
            className={({ isActive }) =>
              isActive ||
              location.pathname === "/checkout" ||
              location.pathname === "/order-success"
                ? "active customer-cart-link"
                : "customer-cart-link"
            }
            onClick={closeMenu}
          >
            <span className="customer-cart-icon">
              <ShoppingCart size={19} />
              {totalItems > 0 && (
                <span className="customer-cart-count">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </span>
            <span>Cart</span>
          </NavLink>

          {!loading && (
            <>
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/my-account"
                    className={({ isActive }) =>
                      isActive ? "active customer-account-link" : "customer-account-link"
                    }
                    onClick={closeMenu}
                  >
                    <UserRound size={17} />
                    <span>My Account</span>
                  </NavLink>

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
