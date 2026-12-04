import { apiGet, apiPut, apiPatch } from "./api";

export async function getMyProfile() {
  return await apiGet("/api/Users/me");
}

export async function updateMyProfile(profileData) {
  return await apiPut("/api/Users/me", profileData);
}

export async function changeMyPassword(passwordData) {
  return await apiPut("/api/Users/me/password", passwordData);
}

export async function getAllUsers() {
  return await apiGet("/api/Users");
}

export async function getUserById(userId) {
  return await apiGet(`/api/Users/${encodeURIComponent(userId)}`);
}

export async function updateUserStatus(userId, isActive) {
  return await apiPatch(
    `/api/Users/${encodeURIComponent(userId)}/status`,
    { isActive }
  );
}

export async function updateUserRole(userId, role) {
  return await apiPatch(
    `/api/Users/${encodeURIComponent(userId)}/role`,
    { role }
  );
}