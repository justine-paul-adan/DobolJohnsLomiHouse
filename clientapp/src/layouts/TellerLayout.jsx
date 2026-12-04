import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LogoutButton from "../components/common/LogoutButton";
import restaurantLogo from "../assets/dobol-johns-logo.webp";

function TellerLayout() {
  const { user } = useAuth();

  return (
    <div className="staff-layout">
      <aside className="staff-sidebar">
        <div className="staff-brand">
          <div className="staff-logo-container">
            <img
              src={restaurantLogo}
              alt="Dobol John's Lomi House"
              className="staff-logo"
            />
          </div>
          <span>Teller Portal</span>
        </div>

        <nav className="staff-navigation">
          <NavLink to="/teller">Dashboard</NavLink>
          <NavLink to="/teller/orders">Order Management</NavLink>
          <NavLink to="/teller/pos">Walk-in POS</NavLink>
          <NavLink to="/teller/payments">Payments</NavLink>
        </nav>

        <div className="staff-sidebar-footer">
          <span>Teller Account</span>
          <LogoutButton />
        </div>
      </aside>

      <div className="staff-main">
        <header className="staff-header">
          <h3>Teller Portal</h3>
          <span>Welcome, {user?.firstName || "Teller"}</span>
        </header>

        <main className="staff-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default TellerLayout;
