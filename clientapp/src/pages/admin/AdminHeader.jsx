
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Bell,
  ChevronDown,
  UserRound,
} from 'lucide-react';

function AdminHeader() {
  const { user } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const firstName = user?.firstName || 'Admin';

  return (
    <header className="admin-header">
      <div className="admin-header-spacer" />

      <div className="admin-header-actions">
        <button
          type="button"
          className="admin-notification-button"
          aria-label="Notifications"
        >
          <Bell size={25} />
          <span className="admin-notification-count">2</span>
        </button>

        <div className="admin-header-divider" />

        <div className="admin-profile-container">
          <button
            type="button"
            className="admin-profile-button"
            onClick={() => setShowProfileMenu((previous) => !previous)}
            aria-expanded={showProfileMenu}
          >
            <span className="admin-profile-avatar">
              <UserRound size={28} />
            </span>

            <span className="admin-profile-name">
              Hello, {firstName}!
            </span>

            <ChevronDown size={18} />
          </button>

          {showProfileMenu && (
            <div className="admin-profile-dropdown">
              <div className="admin-profile-dropdown-info">
                <strong>{user?.firstName} {user?.lastName}</strong>
                <span>{user?.email}</span>
                <small>Administrator</small>
              </div>

              <button
                type="button"
                onClick={() => setShowProfileMenu(false)}
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
