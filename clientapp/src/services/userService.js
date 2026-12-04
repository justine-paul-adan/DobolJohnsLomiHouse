import { apiGet, apiPut } from "./api";

export async function getMyProfile() {
  return await apiGet("/api/Users/me");
}

export async function updateMyProfile(profileData) {
  return await apiPut("/api/Users/me", profileData);
}

export async function changeMyPassword(passwordData) {
  return await apiPut("/api/Users/me/password", passwordData);
}