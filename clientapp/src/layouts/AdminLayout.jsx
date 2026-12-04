import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LogoutButton from "../components/common/LogoutButton";
import restaurantLogo from "../assets/dobol-johns-logo.webp";

function AdminLayout() {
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
          <span>Administration</span>
        </div>

        <nav className="staff-navigation">
          <NavLink to="/admin">Dashboard</NavLink>
          <NavLink to="/admin/menu">Menu Management</NavLink>
          <NavLink to="/admin/categories">Categories</NavLink>
          <NavLink to="/admin/users">User Management</NavLink>
          <NavLink to="/admin/orders">Order Monitoring</NavLink>
          <NavLink to="/admin/payments">Payment Monitoring</NavLink>
          <NavLink to="/admin/reports">Reports</NavLink>
        </nav>

        <div className="staff-sidebar-footer">
          <span>Administrator</span>
          <LogoutButton />
        </div>
      </aside>

      <div className="staff-main">
        <header className="staff-header">
          <h3>Admin Portal</h3>
          <span>Welcome, {user?.firstName || "Admin"}</span>
        </header>

        <main className="staff-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
