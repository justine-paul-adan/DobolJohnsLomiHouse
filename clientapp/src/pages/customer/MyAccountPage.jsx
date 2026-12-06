import { useEffect, useState } from "react";
import {
  UserRound,
  LockKeyhole,
  Mail,
  Phone,
  Save,
  Eye,
  EyeOff,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../../services/userService.js";

function MyAccountPage() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getMyProfile();

        setProfile({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          email: data.email || "",
          phoneNumber: data.phoneNumber || "",
        });
      } catch (error) {
        setProfileError(error.message || "Unable to load your account.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  useEffect(() => {
    if (!isPasswordModalOpen) return;

    function handleEscape(event) {
      if (event.key === "Escape" && !changingPassword) {
        closePasswordModal();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => document.removeEventListener("keydown", handleEscape);
  }, [isPasswordModalOpen, changingPassword]);

  function handleProfileChange(event) {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target;

    setPassword((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function openPasswordModal() {
    setPassword({
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    });

    setPasswordMessage("");
    setPasswordError("");

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);

    setIsPasswordModalOpen(true);
  }

  function closePasswordModal() {
    if (changingPassword) return;

    setIsPasswordModalOpen(false);
    setPasswordMessage("");
    setPasswordError("");

    setPassword({
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    });
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setProfileError("First name and last name are required.");
      return;
    }

    if (!profile.phoneNumber.trim()) {
      setProfileError("Mobile number is required.");
      return;
    }

    setSavingProfile(true);

    try {
      const updatedProfile = await updateMyProfile(profile);

      setProfile({
        firstName: updatedProfile.firstName || "",
        lastName: updatedProfile.lastName || "",
        email: updatedProfile.email || profile.email,
        phoneNumber: updatedProfile.phoneNumber || "",
      });

      updateUser({
        firstName: updatedProfile.firstName,
        lastName: updatedProfile.lastName,
        email: updatedProfile.email,
        phoneNumber: updatedProfile.phoneNumber,
      });

      setProfileMessage("Your personal information has been updated.");
    } catch (error) {
      setProfileError(error.message || "Unable to update your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (password.newPassword.length < 8) {
      setPasswordError("Your new password must contain at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirmNewPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      await changeMyPassword(password);

      setPasswordMessage("Your password has been changed successfully.");

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });

      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordMessage("");
      }, 1200);
    } catch (error) {
      setPasswordError(error.message || "Unable to change your password.");
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <section className="my-account-page">
        <div className="my-account-loading">Loading your account...</div>
      </section>
    );
  }

  return (
    <section className="my-account-page">
      <div className="my-account-container">
        <div className="my-account-heading">
          <span className="my-account-eyebrow">CUSTOMER ACCOUNT</span>
          <h1>My Account</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        <div className="my-account-content">
          {/* Personal Information */}
          <section className="my-account-card">
            <div className="my-account-card-heading">
              <div className="my-account-card-icon">
                <UserRound size={22} />
              </div>

              <div>
                <h2>Personal Information</h2>
                <p>Update your personal details.</p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit}>
              <div className="my-account-form-grid">
                <div className="my-account-field">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={profile.firstName}
                    onChange={handleProfileChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="my-account-field">
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={profile.lastName}
                    onChange={handleProfileChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="my-account-field full-width">
                  <label htmlFor="email">Email Address</label>

                  <div className="my-account-input-icon">
                    <Mail size={18} />
                    <input
                      id="email"
                      type="email"
                      value={profile.email}
                      readOnly
                      disabled
                    />
                  </div>

                  <small>Email address cannot be changed.</small>
                </div>

                <div className="my-account-field full-width">
                  <label htmlFor="phoneNumber">Mobile Number</label>

                  <div className="my-account-input-icon">
                    <Phone size={18} />
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      value={profile.phoneNumber}
                      onChange={handleProfileChange}
                      maxLength={20}
                      required
                    />
                  </div>
                </div>
              </div>

              {profileError && (
                <div className="my-account-message error">{profileError}</div>
              )}

              {profileMessage && (
                <div className="my-account-message success">
                  {profileMessage}
                </div>
              )}

              <button
                type="submit"
                className="my-account-submit"
                disabled={savingProfile}
              >
                <Save size={18} />
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </section>

          {/* Account Security */}
          <section className="my-account-card my-account-security-card">
            <div className="my-account-card-heading">
              <div className="my-account-card-icon">
                <LockKeyhole size={22} />
              </div>

              <div>
                <h2>Account Security</h2>
                <p>Manage your account password and security.</p>
              </div>
            </div>

            <div className="my-account-security-content">
              <div>
                <h3>Password</h3>
                <p>
                  Change your password regularly to keep your account secure.
                </p>
              </div>

              <button
                type="button"
                className="my-account-password-button"
                onClick={openPasswordModal}
              >
                <LockKeyhole size={17} />
                Change Password
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div
          className="my-account-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !changingPassword) {
              closePasswordModal();
            }
          }}
        >
          <div
            className="my-account-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-modal-title"
          >
            <div className="my-account-modal-header">
              <div className="my-account-modal-title">
                <div className="my-account-card-icon">
                  <LockKeyhole size={22} />
                </div>

                <div>
                  <h2 id="password-modal-title">Change Password</h2>
                  <p>Enter your current password and choose a new one.</p>
                </div>
              </div>

              <button
                type="button"
                className="my-account-modal-close"
                onClick={closePasswordModal}
                disabled={changingPassword}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="my-account-password-fields modal-fields">
                <div className="my-account-field">
                  <label htmlFor="currentPassword">Current Password</label>

                  <div className="my-account-password-input">
                    <input
                      id="currentPassword"
                      name="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      value={password.currentPassword}
                      onChange={handlePasswordChange}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      aria-label={
                        showCurrentPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="my-account-field">
                  <label htmlFor="newPassword">New Password</label>

                  <div className="my-account-password-input">
                    <input
                      id="newPassword"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={password.newPassword}
                      onChange={handlePasswordChange}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showNewPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  <small>Use at least 8 characters.</small>
                </div>

                <div className="my-account-field">
                  <label htmlFor="confirmNewPassword">
                    Confirm New Password
                  </label>

                  <div className="my-account-password-input">
                    <input
                      id="confirmNewPassword"
                      name="confirmNewPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={password.confirmNewPassword}
                      onChange={handlePasswordChange}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {passwordError && (
                <div className="my-account-message error">{passwordError}</div>
              )}

              {passwordMessage && (
                <div className="my-account-message success">
                  {passwordMessage}
                </div>
              )}

              <div className="my-account-modal-actions">
                <button
                  type="button"
                  className="my-account-cancel-button"
                  onClick={closePasswordModal}
                  disabled={changingPassword}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="my-account-submit"
                  disabled={changingPassword}
                >
                  <LockKeyhole size={17} />
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default MyAccountPage;
