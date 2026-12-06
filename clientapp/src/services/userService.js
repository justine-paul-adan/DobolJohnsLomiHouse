
import {
  apiGet,
  apiPut,
  apiPatch,
} from './api';

// =========================================
// AUTHENTICATED USER PROFILE
// =========================================

export async function getMyProfile() {
  return await apiGet('/api/Users/me');
}

export async function updateMyProfile(profileData) {
  return await apiPut('/api/Users/me', {
    firstName: profileData.firstName,
    lastName: profileData.lastName,
    phoneNumber: profileData.phoneNumber,
  });
}

export async function changeMyPassword(passwordData) {
  return await apiPut('/api/Users/me/password', {
    currentPassword: passwordData.currentPassword,
    newPassword: passwordData.newPassword,
    confirmNewPassword: passwordData.confirmNewPassword,
  });
}

// =========================================
// ADMIN USER MANAGEMENT
// =========================================

// Retrieve all registered users.
export async function getAllUsers() {
  return await apiGet('/api/Users');
}

// Retrieve a specific user.
export async function getUserById(userId) {
  return await apiGet(`/api/Users/${encodeURIComponent(userId)}`);
}

// Activate or deactivate a user.
export async function updateUserStatus(userId, isActive) {
  return await apiPatch(
    `/api/Users/${encodeURIComponent(userId)}/status`,
    {
      isActive,
    }
  );
}

// Update a user's role.
export async function updateUserRole(userId, role) {
  return await apiPatch(
    `/api/Users/${encodeURIComponent(userId)}/role`,
    {
      role,
    }
  );
}
