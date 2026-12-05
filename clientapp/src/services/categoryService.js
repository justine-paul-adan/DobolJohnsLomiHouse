import { apiGet, apiPost, apiPut, apiDelete } from "./api";

export async function getCategories() {
  return await apiGet("/api/Categories");
}

export async function getCategoryById(categoryId) {
  return await apiGet(`/api/Categories/${categoryId}`);
}

export async function createCategory(category) {
  return await apiPost("/api/Categories", category);
}

export async function updateCategory(categoryId, category) {
  return await apiPut(`/api/Categories/${categoryId}`, category);
}

export async function deleteCategory(categoryId) {
  return await apiDelete(`/api/Categories/${categoryId}`);
}