import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import {
  getAllUsers,
  updateUserStatus,
  updateUserRole,
} from "../../services/userService";

const roles = ["Customer", "Teller", "Admin"];

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadUsers() {
    try {
      setErrorMessage("");
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load users.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleStatusChange(user) {
    const action = user.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.firstName} ${user.lastName}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user.userId);
      setErrorMessage("");
      setSuccessMessage("");

      await updateUserStatus(user.userId, !user.isActive);

      setSuccessMessage(
        `User account ${action}d successfully.`
      );

      await loadUsers();
    } catch (error) {
      setErrorMessage(error.message || "Unable to update user status.");
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handleRoleChange(user, newRole) {
    if (newRole === user.role) return;

    const confirmed = window.confirm(
      `Change ${user.firstName} ${user.lastName}'s role from ${user.role} to ${newRole}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user.userId);
      setErrorMessage("");
      setSuccessMessage("");

      await updateUserRole(user.userId, newRole);

      setSuccessMessage("User role updated successfully.");

      await loadUsers();
    } catch (error) {
      setErrorMessage(error.message || "Unable to update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  }

  const filteredUsers = users.filter((user) => {
    const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      fullName.includes(search) ||
      user.email.toLowerCase().includes(search);

    const matchesRole =
      selectedRole === "All" || user.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="page-container">
      <PageHeader
        title="User Management"
        description="View users and manage their account status and roles."
      />

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <div className="admin-users-filters card">
        <input
          type="text"
          className="form-control"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <select
          className="form-control"
          value={selectedRole}
          onChange={(event) => setSelectedRole(event.target.value)}
        >
          <option value="All">All Roles</option>
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p>Loading users...</p>}

      {!isLoading && filteredUsers.length === 0 && (
        <div className="card">
          <h2>No Users Found</h2>
          <p>Try changing your search or role filter.</p>
        </div>
      )}

      {!isLoading && filteredUsers.length > 0 && (
        <div className="admin-users-table-container card">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.userId}>
                  <td>
                    <strong>
                      {user.firstName} {user.lastName}
                    </strong>
                  </td>

                  <td>{user.email}</td>
                  <td>{user.phoneNumber || "—"}</td>

                  <td>
                    <select
                      className="form-control admin-user-role-select"
                      value={user.role}
                      disabled={updatingUserId === user.userId}
                      onChange={(event) =>
                        handleRoleChange(user, event.target.value)
                      }
                    >
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <span
                      className={
                        user.isActive
                          ? "admin-user-status active"
                          : "admin-user-status inactive"
                      }
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    {new Date(user.createdDate).toLocaleDateString()}
                  </td>

                  <td>
                    <Button
                      variant="accent"
                      disabled={updatingUserId === user.userId}
                      onClick={() => handleStatusChange(user)}
                    >
                      {updatingUserId === user.userId
                        ? "Updating..."
                        : user.isActive
                          ? "Deactivate"
                          : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="admin-users-count">
        Showing {filteredUsers.length} of {users.length} users
      </p>
    </div>
  );
}

export default AdminUsersPage;