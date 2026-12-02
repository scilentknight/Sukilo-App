import { apiRequest } from "@/lib/api/api";
import { authRequest } from "@/lib/api/auth";

const BASE_URL = "/api/v1/catalog";

// GET: List categories
export function listCategories(countryCode, localeCode) {
  const params = new URLSearchParams({
    country_code: countryCode,
    locale_code: localeCode,
  });

  return apiRequest(`${BASE_URL}/categories?${params.toString()}`);
}

// POST: Create category
export function createCategory(data) {
  return authRequest(`${BASE_URL}/categories`, {
    method: "POST",
    body: data,
  });
}

// POST: Enable category
export function enableCategory(categoryId) {
  return authRequest(`${BASE_URL}/categories/${categoryId}/enable`, {
    method: "POST",
  });
}

// POST: Request category
export function requestCategory(data) {
  return authRequest(`${BASE_URL}/category-requests`, {
    method: "POST",
    body: data,
  });
}

// POST: Decide category request
export function decideCategoryRequest(requestId, data) {
  return authRequest(`${BASE_URL}/category-requests/${requestId}/decide`, {
    method: "POST",
    body: data,
  });
}

// PUT: Replace category attributes
export function replaceCategoryAttributes(categoryId, data) {
  return authRequest(`${BASE_URL}/categories/${categoryId}/attributes`, {
    method: "PUT",
    body: data,
  });
}
