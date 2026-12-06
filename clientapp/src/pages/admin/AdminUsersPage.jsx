import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  UserRound,
  ShieldCheck,
  Store,
  UserCheck,
  UserX,
  CalendarDays,
  Pencil,
  X,
  Save,
} from "lucide-react";

import {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
} from "../../services/userService";

import { useAuth } from "../../context/AuthContext";

function AdminUsersPage() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    role: "",
    isActive: true,
  });

  // =========================================
  // LOAD USERS
  // =========================================

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const response = await getAllUsers();

      setUsers(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  // =========================================
  // FILTER USERS
  // =========================================

  const filteredUsers = useMemo(() => {
    return users.filter((userItem) => {
      const fullName = `${userItem.firstName || ""} ${userItem.lastName || ""}`;

      const matchesSearch =
        fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (userItem.email || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (userItem.phoneNumber || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesRole =
        selectedRole === "All" ||
        userItem.role?.toLowerCase() === selectedRole.toLowerCase();

      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, selectedRole]);

  const totalActive = users.filter((userItem) => userItem.isActive).length;
  const totalInactive = users.length - totalActive;

  // =========================================
  // HELPERS
  // =========================================

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-PH", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  }

  function getRoleIcon(role) {
    switch (role?.toLowerCase()) {
      case "admin":
        return <ShieldCheck size={15} />;

      case "teller":
        return <Store size={15} />;

      default:
        return <UserRound size={15} />;
    }
  }

  // Supports common claim and API property names.
  const currentUserId =
    user?.userId || user?.id || user?.userRef || user?.nameIdentifier;

  // =========================================
  // OPEN EDIT MODAL
  // =========================================

  function handleEditUser(userItem) {
    setError("");
    setSuccess("");

    setEditingUser(userItem);

    setEditForm({
      role: userItem.role || "Customer",
      isActive: Boolean(userItem.isActive),
    });
  }

  function closeEditModal() {
    if (saving) return;

    setEditingUser(null);

    setEditForm({
      role: "",
      isActive: true,
    });
  }

  // =========================================
  // UPDATE FORM
  // =========================================

  function handleFormChange(event) {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // =========================================
  // SAVE USER CHANGES
  // =========================================

  async function handleSaveUser(event) {
    event.preventDefault();

    if (!editingUser || saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const roleChanged = editForm.role !== editingUser.role;

      const statusChanged = editForm.isActive !== Boolean(editingUser.isActive);

      if (!roleChanged && !statusChanged) {
        closeEditModal();
        return;
      }

      if (roleChanged && statusChanged) {
        // Apply the role update first.
        await updateUserRole(editingUser.userId, editForm.role);

        // Then update the account status.
        await updateUserStatus(editingUser.userId, editForm.isActive);
      } else if (roleChanged) {
        await updateUserRole(editingUser.userId, editForm.role);
      } else if (statusChanged) {
        await updateUserStatus(editingUser.userId, editForm.isActive);
      }

      setSuccess(
        `Successfully updated ${editingUser.firstName} ${editingUser.lastName}.`,
      );

      setEditingUser(null);

      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to update user.");
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="admin-menu-page admin-users-page">
      {/* PAGE HEADING */}
      <div className="admin-menu-page-header">
        <div>
          <h1 className="admin-menu-page-title">
            <Users size={27} />
            User Management
          </h1>

          <p className="admin-menu-page-subtitle">
            Manage registered users, account roles, and account status.
          </p>
        </div>
      </div>

      {/* ALERT MESSAGES */}
      {error && !editingUser && (
        <div className="admin-menu-alert error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="admin-menu-alert success">
          <UserCheck size={17} />
          {success}
          <button type="button" onClick={() => setSuccess("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="admin-category-summary">
        <div className="admin-category-summary-card">
          <div className="admin-category-summary-icon">
            <Users size={21} />
          </div>

          <div>
            <span>Total Users</span>
            <strong>{users.length}</strong>
          </div>
        </div>

        <div className="admin-category-summary-card">
          <div className="admin-category-summary-icon">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active Users</span>
            <strong>{totalActive}</strong>
          </div>
        </div>

        <div className="admin-category-summary-card">
          <div className="admin-category-summary-icon">
            <UserX size={21} />
          </div>

          <div>
            <span>Inactive Users</span>
            <strong>{totalInactive}</strong>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="admin-menu-toolbar">
        <div className="admin-menu-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search users by name, email, or phone..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          value={selectedRole}
          onChange={(event) => setSelectedRole(event.target.value)}
          className="admin-users-role-filter"
        >
          <option value="All">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="Teller">Teller</option>
          <option value="Customer">Customer</option>
        </select>

        <button
          type="button"
          className="admin-users-refresh-button"
          onClick={loadUsers}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* USER LIST */}
      {loading ? (
        <div className="admin-menu-state">
          <LoaderCircle className="admin-users-spinner" size={30} />
          <p>Loading users...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="admin-menu-state">
          <Users size={35} />
          <h3>No users found</h3>
          <p>Try changing your search or role filter.</p>
        </div>
      ) : (
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Date Registered</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((userItem) => (
                <tr key={userItem.userId}>
                  <td>
                    <div className="admin-users-name">
                      <div className="admin-users-avatar">
                        {(userItem.firstName?.charAt(0) || "U").toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {userItem.firstName} {userItem.lastName}
                        </strong>

                        <span>{userItem.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>{userItem.phoneNumber || "—"}</td>

                  <td>
                    <span
                      className={`admin-users-role admin-users-role-${userItem.role?.toLowerCase()}`}
                    >
                      {getRoleIcon(userItem.role)}
                      {userItem.role || "Unknown"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-users-status ${
                        userItem.isActive ? "active" : "inactive"
                      }`}
                    >
                      {userItem.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <span className="admin-users-date">
                      <CalendarDays size={14} />
                      {formatDate(userItem.createdDate)}
                    </span>
                  </td>

                  <td>
                    <div className="admin-users-actions">
                      <button
                        type="button"
                        className="admin-users-edit-button"
                        title="Edit User"
                        onClick={() => handleEditUser(userItem)}
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-users-results">
        Showing {filteredUsers.length} of {users.length} users
      </div>

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div
          className="admin-menu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditModal();
            }
          }}
        >
          <div className="admin-menu-modal">
            {/* MODAL HEADER */}
            <div className="admin-menu-modal-header">
              <div>
                <h2>Edit User</h2>

                <p>Update the user's role and account status.</p>
              </div>

              <button type="button" onClick={closeEditModal} disabled={saving}>
                <X size={18} />
              </button>
            </div>

            {/* MODAL BODY */}
            <form onSubmit={handleSaveUser}>
              <div className="admin-menu-modal-body">
                {error && (
                  <div className="admin-menu-alert error">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <div className="admin-menu-form-grid">
                  <div className="admin-menu-form-field full-width">
                    <label>Full Name</label>

                    <input
                      type="text"
                      value={`${editingUser.firstName} ${editingUser.lastName}`}
                      disabled
                    />
                  </div>

                  <div className="admin-menu-form-field full-width">
                    <label>Email Address</label>

                    <input type="email" value={editingUser.email} disabled />
                  </div>

                  <div className="admin-menu-form-field full-width">
                    <label htmlFor="user-role">Account Role</label>

                    <select
                      id="user-role"
                      name="role"
                      value={editForm.role}
                      onChange={handleFormChange}
                      required
                      disabled={
                        Boolean(currentUserId) &&
                        String(currentUserId) === String(editingUser.userId)
                      }
                    >
                      <option value="Admin">Admin</option>
                      <option value="Teller">Teller</option>
                      <option value="Customer">Customer</option>
                    </select>

                    {Boolean(currentUserId) &&
                      String(currentUserId) === String(editingUser.userId) && (
                        <small>You cannot change your own Admin role.</small>
                      )}
                  </div>

                  <div className="admin-menu-form-field full-width">
                    <label htmlFor="user-status">Account Status</label>

                    <select
                      id="user-status"
                      name="isActive"
                      value={editForm.isActive ? "true" : "false"}
                      onChange={(event) => {
                        setEditForm((previous) => ({
                          ...previous,
                          isActive: event.target.value === "true",
                        }));
                      }}
                      disabled={
                        Boolean(currentUserId) &&
                        String(currentUserId) === String(editingUser.userId)
                      }
                    >
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>

                    {Boolean(currentUserId) &&
                      String(currentUserId) === String(editingUser.userId) && (
                        <small>You cannot deactivate your own account.</small>
                      )}
                  </div>
                </div>
              </div>

              {/* MODAL ACTIONS */}
              <div className="admin-menu-modal-actions">
                <button
                  type="button"
                  className="admin-menu-cancel-button"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={15} className="admin-users-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={15} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsersPage;
