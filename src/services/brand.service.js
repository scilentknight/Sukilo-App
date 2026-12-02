import { apiRequest } from "@/lib/api/api";
import { authRequest } from "@/lib/api/auth";

const BASE_URL = "/api/v1/catalog";

// GET: List brands
export function listBrands(params = {}) {
  return apiRequest(
    `${BASE_URL}/brands${
      params.country_code || params.locale_code
        ? `?${new URLSearchParams(params).toString()}`
        : ""
    }`,
  );
}

// POST: Request a new brand
export function requestBrand(data) {
  return authRequest(`${BASE_URL}/brand-requests`, {
    method: "POST",
    body: data,
  });
}

// POST: Decide brand request
export function decideBrandRequest(requestId, data) {
  return authRequest(`${BASE_URL}/brand-requests/${requestId}/decide`, {
    method: "POST",
    body: data,
  });
}
