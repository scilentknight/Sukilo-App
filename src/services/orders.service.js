// TODO: swap the fetch below for your own API client (the one used in
// product.service.js) and adjust the endpoint / field names to your backend.

const BASE = process.env.NEXT_PUBLIC_API_URL || "";

/**
 * Create an order.
 * Expected response: { id, payment_url? }
 *  - payment_url present → customer is sent to the wallet (eSewa / Khalti / MyPay)
 *  - otherwise (COD)     → customer goes straight to the success page
 */
export async function createOrder(payload) {
  const res = await fetch(`${BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = new Error(
      data?.message ||
        data?.detail ||
        "We couldn't place your order. Please try again.",
    );
    err.status = res.status;
    throw err;
  }
  return data;
}
