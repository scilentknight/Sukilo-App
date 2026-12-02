// src/lib/normalizeProduct.js
// Turns whatever shape the API returns into one clean product object.

const pick = (...vals) =>
  vals.find((v) => v !== undefined && v !== null && v !== "");

export function normalizeProduct(raw) {
  const price = Number(pick(raw.price, raw.sellingPrice, raw.salePrice, 0));
  const oldPrice = Number(
    pick(raw.oldPrice, raw.originalPrice, raw.compareAtPrice, raw.mrp, 0),
  );

  let discount = Number(
    pick(raw.discount, raw.discountPercent, raw.discountPercentage, 0),
  );
  if (!discount && oldPrice > price && price > 0) {
    discount = Math.round(((oldPrice - price) / oldPrice) * 100);
  }

  // images: [{ image_url, is_primary }] -> primary one, else the first
  const imgs = Array.isArray(raw.images) ? raw.images : [];
  const primary = imgs.find((i) => i?.is_primary) ?? imgs[0];
  const img = pick(
    primary?.image_url,
    primary?.url,
    primary,
    raw.image_url,
    raw.image,
    raw.thumbnail,
  );

  const stockQty = pick(raw.stock, raw.quantity, raw.stockQuantity);

  return {
    id: pick(raw.id, raw._id),
    brand: pick(raw.brand?.name, raw.brand),
    name: pick(raw.name, raw.title, ""),
    price,
    oldPrice: oldPrice > price ? oldPrice : 0,
    discount,
    category: pick(raw.category?.name, raw.category, ""),
    inStock: pick(
      raw.inStock,
      raw.in_stock,
      stockQty !== undefined ? Number(stockQty) > 0 : true,
    ),
    isMall: !!pick(
      raw.is_mall,
      raw.isMall,
      raw.mall,
      raw.vendor?.is_mall,
      raw.seller?.is_mall,
      false,
    ),
    image: typeof img === "string" ? img : "",
    currency: raw.currency,
  };
}

const SYMBOLS = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

export const money = (n, currency) => {
  const value = Number(n).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  if (!currency || currency === "NPR") return `Rs. ${value}`;
  return `${SYMBOLS[currency] ?? currency + " "}${value}`;
};
