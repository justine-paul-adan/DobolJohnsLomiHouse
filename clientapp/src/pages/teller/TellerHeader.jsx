
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  UserRound,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext.jsx";

function TellerHeader() {
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const firstName = user?.firstName || "Teller";
  const lastName = user?.lastName || "";

  const fullName = `${firstName} ${lastName}`.trim();

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="teller-header">
      <div className="teller-header-brand">
        <img
          src="/src/assets/logo.webp"
          alt="Dobol John's Lomi House"
          className="teller-header-logo"
        />

        <div className="teller-header-brand-name">
          <strong>DOBOL JOHN'S</strong>
          <span>LOMI HOUSE</span>
        </div>
      </div>

      <div className="teller-header-actions">
        <button
          type="button"
          className="teller-header-notification"
          title="Notifications"
        >
          <Bell size={21} />
          <span className="teller-notification-badge">2</span>
        </button>

        <div className="teller-header-profile">
          <button
            type="button"
            className="teller-profile-trigger"
            onClick={() => setShowProfileMenu((previous) => !previous)}
          >
            <div className="teller-profile-avatar">
              {initials || <UserRound size={19} />}
            </div>

            <span className="teller-profile-name">
              Hello, {fullName}
            </span>

            <ChevronDown size={16} />
          </button>

          {showProfileMenu && (
            <div className="teller-profile-dropdown">
              <div className="teller-profile-dropdown-info">
                <strong>{fullName}</strong>
                <span>Teller</span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default TellerHeader;
