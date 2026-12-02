"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ShoppingCart,
  Package,
  X,
} from "lucide-react";
import { WISHLIST_KEY } from "@/lib/constants";

// const WISHLIST_KEY = "sukilo_wishlist";

function getProductImage(product) {
  if (product.image) return product.image;
  if (product.thumbnail) return product.thumbnail;
  if (product.image_url) return product.image_url;

  if (Array.isArray(product.images) && product.images.length > 0) {
    const first = product.images[0];

    return typeof first === "string"
      ? first
      : first?.url || first?.image_url || "";
  }

  return "";
}

function getProductName(product) {
  return (
    product.name || product.title || product.product_name || "Unnamed Product"
  );
}

function getProductId(product) {
  return String(product.id || product.product_id || product._id || "");
}

function formatPrice(price, currency = "NPR") {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      const parsed = saved ? JSON.parse(saved) : [];

      setWishlist(
        Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.items)
            ? parsed.items
            : [],
      );
    } catch (error) {
      console.error("Unable to load wishlist:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }

    const syncWishlist = () => {
      try {
        const saved = localStorage.getItem(WISHLIST_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        setWishlist(
          Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed?.items)
              ? parsed.items
              : [],
        );
      } catch {
        setWishlist([]);
      }
    };

    window.addEventListener("storage", syncWishlist);
    window.addEventListener("sukilo:wishlist-updated", syncWishlist);

    return () => {
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener("sukilo:wishlist-updated", syncWishlist);
    };
  }, []);

  function saveWishlist(updatedWishlist) {
    setWishlist(updatedWishlist);

    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(updatedWishlist));

      window.dispatchEvent(new Event("sukilo:wishlist-updated"));
    } catch (error) {
      console.error("Unable to save wishlist:", error);
    }
  }

  function removeProduct(product) {
    const productId = getProductId(product);

    setRemovingId(productId);

    const updatedWishlist = wishlist.filter((item) => {
      if (productId) {
        return getProductId(item) !== productId;
      }

      return item !== product;
    });

    saveWishlist(updatedWishlist);
    setRemovingId(null);
  }

  function clearWishlist() {
    saveWishlist([]);
    setConfirmClear(false);
  }

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-gray-50 px-4 py-12 dark:bg-gray-950">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 h-8 w-48 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="transition hover:text-[#41c9b4]">
            Home
          </Link>

          <span>/</span>

          <span className="font-medium text-gray-900 dark:text-white">
            Wishlist
          </span>
        </nav>

        {/* Page Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#41c9b4]/10 text-[#41c9b4]">
              <Heart className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                My Wishlist
              </h1>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {wishlist.length}{" "}
                {wishlist.length === 1 ? "product" : "products"} saved for later
              </p>
            </div>
          </div>

          {wishlist.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
            >
              <Trash2 className="h-4 w-4" />
              Clear Wishlist
            </button>
          )}
        </div>

        {/* Empty Wishlist */}
        {wishlist.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#41c9b4]/10">
              <Heart className="h-12 w-12 text-[#41c9b4]" />
            </div>

            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Your wishlist is empty
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
              Save your favorite products here and easily find them whenever you
              want.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#41c9b4] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#35b5a2]"
            >
              <ShoppingBag className="h-4 w-4" />
              Explore Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Product Grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
              {wishlist.map((product, index) => {
                const id = getProductId(product);
                const image = getProductImage(product);
                const name = getProductName(product);
                const price = product.price ?? product.selling_price;
                const currency = product.currency || "NPR";
                const productHref = id
                  ? `/products/${encodeURIComponent(id)}`
                  : "/products";

                return (
                  <article
                    key={id || index}
                    className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                  >
                    {/* Remove Button */}
                    <button
                      type="button"
                      onClick={() => removeProduct(product)}
                      disabled={removingId === id}
                      aria-label={`Remove ${name} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-gray-500 shadow-sm transition hover:bg-red-50 hover:text-red-500 dark:bg-gray-800/95 dark:text-gray-300 dark:hover:bg-red-950 dark:hover:text-red-400"
                    >
                      <X className="h-4 w-4" />
                    </button>

                    {/* Product Image */}
                    <Link
                      href={productHref}
                      className="relative block aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800"
                    >
                      {image ? (
                        <Image
                          src={image}
                          alt={name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          className="object-contain p-3 transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-12 w-12 text-gray-300 dark:text-gray-600" />
                        </div>
                      )}
                    </Link>

                    {/* Product Details */}
                    <div className="p-3 sm:p-4">
                      {product.brand && (
                        <p className="mb-1 truncate text-xs font-medium uppercase tracking-wide text-gray-400">
                          {product.brand}
                        </p>
                      )}

                      <Link href={productHref}>
                        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-gray-800 transition hover:text-[#41c9b4] dark:text-gray-100">
                          {name}
                        </h3>
                      </Link>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-[#41c9b4]">
                          {formatPrice(price, currency)}
                        </p>

                        <Link
                          href={productHref}
                          aria-label={`View ${name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#41c9b4]/10 text-[#41c9b4] transition hover:bg-[#41c9b4] hover:text-white"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Continue Shopping */}
            <div className="mt-10 flex justify-center">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-lg border border-[#41c9b4] px-6 py-3 text-sm font-semibold text-[#41c9b4] transition hover:bg-[#41c9b4] hover:text-white"
              >
                Continue Shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Clear Wishlist Confirmation */}
      {confirmClear && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmClear(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-950">
              <Trash2 className="h-6 w-6" />
            </div>

            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Clear your wishlist?
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              This will remove all saved products from your wishlist. This
              action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={clearWishlist}
                className="flex-1 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
