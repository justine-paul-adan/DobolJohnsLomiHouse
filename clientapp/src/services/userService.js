
import { apiGet, apiPut } from './api';

// Retrieve the currently authenticated user's profile.
export async function getMyProfile() {
  return await apiGet('/api/Users/me');
}

// Update first name, last name, and mobile number.
export async function updateMyProfile(profileData) {
  return await apiPut('/api/Users/me', {
    firstName: profileData.firstName,
    lastName: profileData.lastName,
    phoneNumber: profileData.phoneNumber,
  });
}

// Change the currently authenticated user's password.
export async function changeMyPassword(passwordData) {
  return await apiPut('/api/Users/me/password', {
    currentPassword: passwordData.currentPassword,
    newPassword: passwordData.newPassword,
    confirmNewPassword: passwordData.confirmNewPassword,
  });
}
