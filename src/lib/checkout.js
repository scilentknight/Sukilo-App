// Shared checkout constants + helpers (no React in here).

export const FREE_DELIVERY_ABOVE = 2000; // NPR – keep in sync with the cart page
export const DELIVERY_FEE = 100; // NPR

export const PROVINCES = [
  "Koshi",
  "Madhesh",
  "Bagmati",
  "Gandaki",
  "Lumbini",
  "Karnali",
  "Sudurpashchim",
];

export const PAYMENT_METHODS = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in cash when your order arrives.",
    online: false,
  },
  {
    id: "esewa",
    label: "eSewa",
    description: "Pay with your eSewa wallet.",
    online: true,
  },
  {
    id: "khalti",
    label: "Khalti",
    description: "Pay with your Khalti wallet.",
    online: true,
  },
  {
    id: "mypay",
    label: "MyPay",
    description: "Pay with your MyPay wallet.",
    online: true,
  },
];

export const EMPTY_FORM = {
  fullName: "",
  phone: "",
  email: "",
  province: "",
  district: "",
  municipality: "",
  ward: "",
  street: "",
  landmark: "",
  notes: "",
  paymentMethod: "cod",
};

export function calcTotals(subtotal) {
  const delivery =
    subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  return { subtotal, delivery, total: subtotal + delivery };
}

// "+977 98-12345678" → "9812345678"
export const normalizePhone = (v) =>
  String(v || "")
    .replace(/[\s-]/g, "")
    .replace(/^\+?977/, "");

/** Returns an object of { fieldName: "message" }. Empty object = valid. */
export function validateCheckout(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Enter your full name.";
  if (!/^9[78]\d{8}$/.test(normalizePhone(f.phone)))
    e.phone = "Enter a valid 10-digit mobile number (98XXXXXXXX).";
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim()))
    e.email = "Enter a valid email address.";
  if (!f.province) e.province = "Select a province.";
  if (!f.district.trim()) e.district = "Enter your district.";
  if (!f.municipality.trim())
    e.municipality = "Enter your municipality or city.";
  const ward = Number(f.ward);
  if (!Number.isInteger(ward) || ward < 1 || ward > 35)
    e.ward = "Enter a ward number (1–35).";
  if (f.street.trim().length < 3)
    e.street = "Enter your street, tole or house details.";
  if (!PAYMENT_METHODS.some((m) => m.id === f.paymentMethod))
    e.paymentMethod = "Choose a payment method.";
  return e;
}
