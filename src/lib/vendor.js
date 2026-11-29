import { authRequest } from "./api/auth";
import { toQueryString } from "./api/api";

/* Seller onboarding endpoints (app/api/v1/endpoints/vendor_applications.py) */

export function listOwnVendorApplications() {
  return authRequest("/api/v1/vendor/applications");
}

export function createVendorApplication(payload) {
  return authRequest("/api/v1/vendor/applications", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateVendorApplication(vendorCountryId, payload) {
  return authRequest(`/api/v1/vendor/applications/${vendorCountryId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function addVendorDocument(vendorCountryId, payload) {
  return authRequest(
    `/api/v1/vendor/applications/${vendorCountryId}/documents`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function submitVendorApplication(vendorCountryId, termsVersion) {
  return authRequest(`/api/v1/vendor/applications/${vendorCountryId}/submit`, {
    method: "POST",
    body: JSON.stringify({ terms_version: termsVersion }),
  });
}

export function getVendorApplication(vendorCountryId) {
  return authRequest(`/api/v1/vendor/applications/${vendorCountryId}`);
}

/* Seller storefront, payouts, warehouses, staff (vendor_store.py / vendor_staff.py) */

export function getVendorOverview(vendorId, countryCode) {
  return authRequest(
    `/api/v1/vendor/overview${toQueryString({ vendor_id: vendorId, country_code: countryCode })}`,
  );
}

export function saveVendorStore(payload) {
  return authRequest("/api/v1/vendor/stores", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function activateVendorStore(payload) {
  return authRequest("/api/v1/vendor/stores/activate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveVendorPayout(payload) {
  return authRequest("/api/v1/vendor/payout-accounts", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function addVendorWarehouse(payload) {
  return authRequest("/api/v1/vendor/warehouses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function inviteVendorStaff(payload) {
  return authRequest("/api/v1/vendor/staff/invitations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function acceptVendorInvitation(invitationId, token) {
  return authRequest(`/api/v1/vendor/staff/invitations/${invitationId}/accept`, {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}
