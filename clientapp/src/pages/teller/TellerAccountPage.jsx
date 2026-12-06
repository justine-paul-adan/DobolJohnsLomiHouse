
import { useEffect, useState } from "react";
import {
  UserRound,
  LockKeyhole,
  Save,
  KeyRound,
  Mail,
  Phone,
  X,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../../services/userService";

function TellerAccountPage() {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    role: "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [error, setError] = useState("");
  const [originalProfile, setOriginalProfile] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyProfile();

      const loadedProfile = {
        firstName: response.firstName || "",
        lastName: response.lastName || "",
        email: response.email || "",
        phoneNumber: response.phoneNumber || "",
        role: response.role || "",
      };

      setProfile(loadedProfile);
      setOriginalProfile(loadedProfile);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load account information.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setProfileMessage("");
  };

  const hasProfileChanges =
    originalProfile !== null &&
    (profile.firstName !== originalProfile.firstName ||
      profile.lastName !== originalProfile.lastName ||
      profile.phoneNumber !== originalProfile.phoneNumber);

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      setSavingProfile(true);
      setProfileMessage("");
      setError("");

      await updateMyProfile(profile);

      setOriginalProfile({ ...profile });

      setProfileMessage(
        "Account information updated successfully.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update account information.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");

    if (password.newPassword !== password.confirmNewPassword) {
      setPasswordMessage(
        "New password and confirmation do not match.",
      );
      return;
    }

    try {
      setSavingPassword(true);

      await changeMyPassword(password);

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });

      setShowPasswordModal(false);
      setProfileMessage("Password changed successfully.");
    } catch (err) {
      setPasswordMessage(
        err.response?.data?.message ||
          "Unable to change password.",
      );
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-account-loading">
        Loading account information...
      </div>
    );
  }

  return (
    <div className="admin-account-page">
      <div className="admin-account-heading">
        <div>
          <h1>My Account</h1>
          <p>
            Manage your personal information and account security.
          </p>
        </div>
      </div>

      {error && (
        <div className="admin-account-message error">
          {error}
        </div>
      )}

      {/* PERSONAL INFORMATION */}
      <section className="admin-account-card">
        <div className="admin-account-card-header">
          <div className="admin-account-card-icon">
            <UserRound size={25} fill="currentColor" />
          </div>

          <div>
            <h2>Personal Information</h2>
            <p>Update your personal details.</p>
            <span className="admin-account-header-line"></span>
          </div>
        </div>

        <form onSubmit={handleSaveProfile}>
          <div className="admin-account-form-grid">
            <div className="admin-account-field">
              <label htmlFor="teller-firstName">First Name</label>

              <div className="admin-account-input-wrapper">
                <UserRound size={16} />
                <input
                  id="teller-firstName"
                  type="text"
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleProfileChange}
                  required
                />
              </div>
            </div>

            <div className="admin-account-field">
              <label htmlFor="teller-lastName">Last Name</label>

              <div className="admin-account-input-wrapper">
                <UserRound size={16} />
                <input
                  id="teller-lastName"
                  type="text"
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleProfileChange}
                  required
                />
              </div>
            </div>

            <div className="admin-account-field full-width">
              <label htmlFor="teller-email">Email Address</label>

              <div className="admin-account-input-wrapper disabled">
                <Mail size={16} />
                <input
                  id="teller-email"
                  type="email"
                  value={profile.email}
                  disabled
                />
              </div>

              <small>Email address cannot be changed.</small>
            </div>

            <div className="admin-account-field full-width">
              <label htmlFor="teller-phoneNumber">
                Mobile Number
              </label>

              <div className="admin-account-input-wrapper">
                <Phone size={16} />
                <input
                  id="teller-phoneNumber"
                  type="tel"
                  name="phoneNumber"
                  value={profile.phoneNumber}
                  onChange={handleProfileChange}
                />
              </div>
            </div>
          </div>

          {profileMessage && (
            <div className="admin-account-message success">
              {profileMessage}
            </div>
          )}

          <div className="admin-account-form-actions">
            <button
              type="submit"
              className="admin-account-save-button"
              disabled={!hasProfileChanges || savingProfile}
            >
              <Save size={17} />
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* ACCOUNT SECURITY */}
      <section className="admin-account-card admin-account-security-card">
        <div className="admin-account-card-header">
          <div className="admin-account-card-icon">
            <LockKeyhole size={25} fill="currentColor" />
          </div>

          <div>
            <h2>Account Security</h2>
            <p>Manage your account password and security.</p>
            <span className="admin-account-header-line"></span>
          </div>
        </div>

        <div className="admin-account-security-row">
          <div className="admin-account-field">
            <label>Password</label>

            <div className="admin-account-input-wrapper password-placeholder">
              <LockKeyhole size={16} />
              <span>
                Change your password regularly to keep your
                account secure.
              </span>
            </div>
          </div>

          <button
            type="button"
            className="admin-account-password-button"
            onClick={() => {
              setPasswordMessage("");
              setShowPasswordModal(true);
            }}
          >
            <LockKeyhole size={16} />
            Change Password
          </button>
        </div>
      </section>

      {/* CHANGE PASSWORD MODAL */}
      {showPasswordModal && (
        <div
          className="admin-account-modal-overlay"
          onClick={() => setShowPasswordModal(false)}
        >
          <div
            className="admin-account-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-account-modal-header">
              <div>
                <h2>Change Password</h2>
                <p>Enter your current and new password.</p>
              </div>

              <button
                type="button"
                className="admin-account-modal-close"
                onClick={() => setShowPasswordModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleChangePassword}>
              <div className="admin-account-password-fields">
                <div className="admin-account-field">
                  <label htmlFor="teller-currentPassword">
                    Current Password
                  </label>
                  <input
                    id="teller-currentPassword"
                    type="password"
                    name="currentPassword"
                    value={password.currentPassword}
                    onChange={handlePasswordChange}
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div className="admin-account-field">
                  <label htmlFor="teller-newPassword">
                    New Password
                  </label>
                  <input
                    id="teller-newPassword"
                    type="password"
                    name="newPassword"
                    value={password.newPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="admin-account-field">
                  <label htmlFor="teller-confirmNewPassword">
                    Confirm New Password
                  </label>
                  <input
                    id="teller-confirmNewPassword"
                    type="password"
                    name="confirmNewPassword"
                    value={password.confirmNewPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>

              {passwordMessage && (
                <div className="admin-account-message error">
                  {passwordMessage}
                </div>
              )}

              <div className="admin-account-modal-actions">
                <button
                  type="button"
                  className="admin-account-cancel-button"
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-account-save-button"
                  disabled={savingPassword}
                >
                  <KeyRound size={16} />
                  {savingPassword
                    ? "Updating..."
                    : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TellerAccountPage;
