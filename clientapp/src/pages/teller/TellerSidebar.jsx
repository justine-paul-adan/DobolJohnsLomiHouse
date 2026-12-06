
import { NavLink, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  ShoppingBasket,
  CreditCard,
  UserRound,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";
import logo from "../../assets/logo.webp";

const navigationItems = [
  {
    label: "Order Management",
    path: "/teller/orders",
    icon: ClipboardList,
  },
  {
    label: "Walk-in POS",
    path: "/teller/pos",
    icon: ShoppingBasket,
  },
  {
    label: "Payments",
    path: "/teller/payments",
    icon: CreditCard,
  },
  {
    label: "Account",
    path: "/teller/account",
    icon: UserRound,
  },
];

function TellerSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="teller-sidebar">
      <div className="teller-sidebar-brand">
        <img
          src={logo}
          alt="Dobol John's Lomi House"
          className="teller-sidebar-logo"
        />

        <span className="teller-sidebar-portal">
          Teller Portal
        </span>
      </div>

      <nav className="teller-sidebar-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `teller-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} strokeWidth={2.5} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="teller-sidebar-footer">
        <button
          type="button"
          className="teller-sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default TellerSidebar;
