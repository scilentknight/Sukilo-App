

import { WISHLIST_KEY } from "@/lib/constants";

function getProductId(product) {
  return String(product.id || product.product_id || product._id || "");
}

export function getWishlist() {
  if (typeof window === "undefined") return [];

  try {
    const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");

    return Array.isArray(saved)
      ? saved
      : Array.isArray(saved?.items)
        ? saved.items
        : [];
  } catch {
    return [];
  }
}

function notifyWishlist(updatedWishlist, product, action) {
  window.dispatchEvent(
    new CustomEvent("sukilo:wishlist-updated", {
      detail: {
        wishlist: updatedWishlist,
        count: updatedWishlist.length,
        product,
        action,
      },
    }),
  );

  window.dispatchEvent(
    new CustomEvent("sukilo:toast", {
      detail: {
        type: action === "added" ? "success" : "info",
        message:
          action === "added"
            ? `${product.name || product.title || "Product"} added to wishlist`
            : `${product.name || product.title || "Product"} removed from wishlist`,
      },
    }),
  );
}

export function toggleWishlist(product) {
  const wishlist = getWishlist();
  const productId = getProductId(product);

  if (!productId) {
    console.error("Cannot update wishlist: Product ID is missing.");
    return false;
  }

  const exists = wishlist.some((item) => getProductId(item) === productId);

  const updatedWishlist = exists
    ? wishlist.filter((item) => getProductId(item) !== productId)
    : [...wishlist, product];

  localStorage.setItem(WISHLIST_KEY, JSON.stringify(updatedWishlist));

  notifyWishlist(updatedWishlist, product, exists ? "removed" : "added");

  return !exists;
}
