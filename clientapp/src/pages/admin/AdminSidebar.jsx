
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Utensils,
  Grid2X2,
  Users,
  ShoppingCart,
  CreditCard,
  ChartColumn,
  UserRound,
  LogOut,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import logo from '../../assets/logo.webp';

const navigationItems = [
  {
    label: 'Dashboard',
    path: '/admin',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Menu Management',
    path: '/admin/menu',
    icon: Utensils,
  },
  {
    label: 'Categories',
    path: '/admin/categories',
    icon: Grid2X2,
  },
  {
    label: 'User Management',
    path: '/admin/users',
    icon: Users,
  },
  {
    label: 'Order Monitoring',
    path: '/admin/orders',
    icon: ShoppingCart,
  },
  {
    label: 'Payment Monitoring',
    path: '/admin/payments',
    icon: CreditCard,
  },
  {
    label: 'Reports',
    path: '/admin/reports',
    icon: ChartColumn,
  },
  {
    label: 'Account',
    path: '/admin/account',
    icon: UserRound,
  },
];

function AdminSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <img
          src={logo}
          alt="Dobol John's Lomi House"
          className="admin-sidebar-logo"
        />
      </div>

      <nav className="admin-sidebar-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `admin-sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={22} strokeWidth={2.5} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer">
        <span className="admin-sidebar-role">
          Administrator
        </span>

        <button
          type="button"
          className="admin-sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={21} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
