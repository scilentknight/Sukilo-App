// export const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
// ).replace(/\/+$/, "");

// export class ApiError extends Error {
//   constructor(message, status, body) {
//     super(message);
//     this.name = "ApiError";
//     this.status = status;
//     this.body = body;
//   }
// }

// export function resolveAssetUrl(path) {
//   if (!path) return null;
//   if (/^(https?:|data:|blob:)/i.test(path)) return path;
//   return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
// }

// export function toQueryString(params = {}) {
//   const query = new URLSearchParams();
//   for (const [key, value] of Object.entries(params)) {
//     if (value !== undefined && value !== null && value !== "")
//       query.set(key, String(value));
//   }
//   const qs = query.toString();
//   return qs ? `?${qs}` : "";
// }

// function errorMessage(body, status) {
//   const detail = body?.detail;
//   if (typeof detail === "string") return detail;
//   if (Array.isArray(detail))
//     return detail.map((item) => item.msg || JSON.stringify(item)).join(", ");
//   if (typeof detail?.message === "string") return detail.message;
//   if (typeof body?.message === "string") return body.message;
//   return `API request failed (${status})`;
// }

// export async function apiRequest(path, options = {}) {
//   const { headers: customHeaders, ...requestOptions } = options;
//   const headers = new Headers(customHeaders || {});

//   if (
//     requestOptions.body &&
//     !(requestOptions.body instanceof FormData) &&
//     !headers.has("Content-Type")
//   ) {
//     headers.set("Content-Type", "application/json");
//   }
//   if (!headers.has("Accept")) headers.set("Accept", "application/json");

//   let response;
//   try {
//     response = await fetch(`${API_URL}${path}`, {
//       credentials: "include",
//       ...requestOptions,
//       headers,
//     });
//   } catch (error) {
//     if (error?.name === "AbortError") throw error;
//     throw new ApiError(
//       `Could not reach the Sukilo API at ${API_URL}. Make sure the backend is running.`,
//       0,
//     );
//   }

//   if (!response.ok) {
//     const body = await response.json().catch(() => null);
//     throw new ApiError(
//       errorMessage(body, response.status),
//       response.status,
//       body,
//     );
//   }

//   if (
//     response.status === 204 ||
//     response.status === 205 ||
//     response.headers.get("Content-Length") === "0"
//   ) {
//     return null;
//   }

//   const contentType = response.headers.get("Content-Type") || "";
//   return contentType.includes("application/json")
//     ? response.json()
//     : response.text();
// }

const PRODUCTION_API_URL = "https://sukiloapi.globaltechsolution.com.np";
const DEVELOPMENT_API_URL = "http://localhost:8000";
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const isLocalApiUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(
  configuredApiUrl || "",
);

// NEXT_PUBLIC_* values are embedded at build time. Keep production safe even
// when the deployment environment is missing or mistakenly sets a local URL.
export const API_URL = (
  process.env.NODE_ENV === "production"
    ? configuredApiUrl && !isLocalApiUrl
      ? configuredApiUrl
      : PRODUCTION_API_URL
    : configuredApiUrl || DEVELOPMENT_API_URL
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export function resolveAssetUrl(path) {
  if (!path) return null;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function toQueryString(params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "")
      query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

function errorMessage(body, status) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((item) => item.msg || JSON.stringify(item)).join(", ");
  if (typeof detail?.message === "string") return detail.message;
  if (typeof body?.message === "string") return body.message;
  return `API request failed (${status})`;
}

export async function apiRequest(path, options = {}) {
  const { headers: customHeaders, ...requestOptions } = options;
  const headers = new Headers(customHeaders || {});

  if (
    requestOptions.body &&
    !(requestOptions.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      ...requestOptions,
      headers,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError(
      `Could not reach the Sukilo API at ${API_URL}. Make sure the backend is running.`,
      0,
    );
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      errorMessage(body, response.status),
      response.status,
      body,
    );
  }

  if (
    response.status === 204 ||
    response.status === 205 ||
    response.headers.get("Content-Length") === "0"
  ) {
    return null;
  }

  const contentType = response.headers.get("Content-Type") || "";
  return contentType.includes("application/json")
    ? response.json()
    : response.text();
}
