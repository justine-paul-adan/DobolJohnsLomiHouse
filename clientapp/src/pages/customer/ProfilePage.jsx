import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../../services/userService";

function ProfilePage() {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    createdDate: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getMyProfile();

        setProfile({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          email: data.email || "",
          phoneNumber: data.phoneNumber || "",
          createdDate: data.createdDate || "",
        });
      } catch (error) {
        setErrorMessage(error.message || "Unable to load your profile.");
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSaving) return;

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const updatedProfile = await updateMyProfile({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phoneNumber: profile.phoneNumber.trim(),
      });

      setProfile((current) => ({
        ...current,
        firstName: updatedProfile.firstName,
        lastName: updatedProfile.lastName,
        email: updatedProfile.email,
        phoneNumber: updatedProfile.phoneNumber,
      }));

      setSuccessMessage("Profile updated successfully.");
    } catch (error) {
      setErrorMessage(error.message || "Unable to update your profile.");
    } finally {
      setIsSaving(false);
    }
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target;

    setPasswordData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (isChangingPassword) return;

    setIsChangingPassword(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      await changeMyPassword(passwordData);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });

      setPasswordSuccess("Password changed successfully.");
    } catch (error) {
      setPasswordError(error.message || "Unable to change your password.");
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <div className="page-container">
      <PageHeader
        title="My Account"
        description="View and manage your personal information."
      />

      {isLoading && <p>Loading your profile...</p>}

      {!isLoading && errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {!isLoading && !errorMessage && (
        <div className="card">
          <h2>Personal Information</h2>

          {successMessage && (
            <div className="success-message">{successMessage}</div>
          )}

          <form className="checkout-form" onSubmit={handleSubmit}>
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              name="firstName"
              className="form-control"
              value={profile.firstName}
              onChange={handleChange}
              maxLength={100}
              required
            />

            <label htmlFor="lastName">Last Name</label>
            <input
              id="lastName"
              name="lastName"
              className="form-control"
              value={profile.lastName}
              onChange={handleChange}
              maxLength={100}
              required
            />

            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              className="form-control"
              value={profile.email}
              disabled
            />

            <label htmlFor="phoneNumber">Mobile Number</label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              className="form-control"
              value={profile.phoneNumber}
              onChange={handleChange}
              maxLength={20}
              required
            />

            <label htmlFor="createdDate">Member Since</label>
            <input
              id="createdDate"
              className="form-control"
              value={
                profile.createdDate
                  ? new Date(profile.createdDate).toLocaleDateString("en-PH")
                  : ""
              }
              disabled
            />

            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </div>
      )}

      <div className="card" style={{ marginTop: "24px" }}>
        <h2>Change Password</h2>

        {passwordError && <div className="error-message">{passwordError}</div>}

        {passwordSuccess && (
          <div className="success-message">{passwordSuccess}</div>
        )}

        <form className="checkout-form" onSubmit={handlePasswordSubmit}>
          <label htmlFor="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            className="form-control"
            value={passwordData.currentPassword}
            onChange={handlePasswordChange}
            required
          />

          <label htmlFor="newPassword">New Password</label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            className="form-control"
            value={passwordData.newPassword}
            onChange={handlePasswordChange}
            minLength={8}
            required
          />

          <label htmlFor="confirmNewPassword">Confirm New Password</label>
          <input
            id="confirmNewPassword"
            name="confirmNewPassword"
            type="password"
            className="form-control"
            value={passwordData.confirmNewPassword}
            onChange={handlePasswordChange}
            minLength={8}
            required
          />

          <Button type="submit" disabled={isChangingPassword}>
            {isChangingPassword ? "Changing Password..." : "Change Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
