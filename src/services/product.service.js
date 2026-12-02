import { apiRequest, toQueryString } from "@/lib/api/api";
import { authRequest } from "@/lib/api/auth";

const BASE_URL = "/api/v1/products";

// GET: List products
export function listProducts(params = {}) {
  return apiRequest(`${BASE_URL}${toQueryString(params)}`);
}

// GET: Get product by ID
export function getProduct(id) {
  return apiRequest(`${BASE_URL}/${id}`);
}

// GET: Get product by GTIN
export function getProductByGtin(gtin) {
  return apiRequest(`${BASE_URL}/gtin/${encodeURIComponent(gtin)}`);
}

// GET: List product categories
export function listProductCategories(params = {}) {
  return apiRequest(`${BASE_URL}/categories${toQueryString(params)}`);
}

// POST: Create product
export function createProduct(formData) {
  return authRequest(BASE_URL, {
    method: "POST",
    body: formData,
  });
}

// DELETE: Delete product
export function deleteProduct(id) {
  return authRequest(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}
