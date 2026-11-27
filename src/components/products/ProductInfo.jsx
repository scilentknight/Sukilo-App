"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/format";
import {
  BoxIcon,
  ChevronRight,
  MinusIcon,
  PinIcon,
  PlusIcon,
  ShareIcon,
  ShieldCheck,
  ShoppingCart,
  StoreIcon,
  WalletIcon,
  Zap,
} from "lucide-react";

const STORE_NAME = "Sukilo";

export default function ProductInfo({
  product,
  qty,
  setQty,
  onAdd,
  onBuy,
  added,
  actionsRef,
  onCheckDelivery,
}) {
  const inStock = product.stock == null ? true : product.stock > 0;
  const maxQty = product.stock ?? 99;
  const isMall = product.is_mall !== false;
  const blurb = product.short_description || product.description;

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else await navigator.clipboard.writeText(url);
    } catch {}
  }

  return (
    <div className="flex flex-col">
      {(isMall || product.brand) && (
        <div className="mb-4 flex items-center gap-3">
          {isMall && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b1b5e] px-3 py-1.5 text-sm font-bold text-white">
              <ShieldCheck className="size-4" /> Mall
            </span>
          )}
          {product.brand && (
            <span className="font-medium text-[#7b2fc4]">{product.brand}</span>
          )}
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink-900 sm:text-4xl">
          {product.name}
        </h1>
        <button
          type="button"
          onClick={share}
          aria-label="Share this product"
          className="mt-2 shrink-0 text-ink-400 hover:text-ink-700"
        >
          <ShareIcon className="size-6" />
        </button>
      </div>

      <p className="mt-6 text-4xl font-bold text-[#ff7f2a]">
        {formatPrice(product.price, product.currency)}
      </p>
      <p className="mt-1 text-sm text-ink-400">Inclusive of all taxes</p>

      {blurb && (
        <p className="mt-6 line-clamp-3 leading-relaxed text-ink-600">
          {blurb}
        </p>
      )}

      <p
        className={`mt-6 flex items-center gap-2 font-medium ${inStock ? "text-green-600" : "text-red-600"}`}
      >
        <span
          className={`size-2.5 rounded-full ${inStock ? "bg-green-500" : "bg-red-500"}`}
        />
        {inStock ? "In Stock" : "Out of Stock"}
      </p>

      {/* Quantity */}
      <div className="mt-6 inline-flex w-fit items-center rounded-xl border border-ink-200 bg-white">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1}
          aria-label="Decrease quantity"
          className="flex h-12 w-12 items-center justify-center text-ink-500 hover:text-ink-900 disabled:opacity-40"
        >
          <MinusIcon />
        </button>
        <span className="min-w-10 text-center font-semibold" aria-live="polite">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
          disabled={qty >= maxQty}
          aria-label="Increase quantity"
          className="flex h-12 w-12 items-center justify-center text-ink-500 hover:text-ink-900 disabled:opacity-40"
        >
          <PlusIcon />
        </button>
      </div>

      {/* Main actions – the sticky bar shows when this block leaves the screen */}
      <div ref={actionsRef} className="mt-6 grid gap-3">
        <button
          type="button"
          onClick={onAdd}
          disabled={!inStock}
          className="flex h-14 items-center justify-center gap-3 rounded-xl bg-[#ff7f2a] text-lg font-semibold text-white transition-colors hover:bg-[#f06d17] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart className="size-6" />
          {added ? "Added to cart ✓" : "Add to Cart"}
        </button>
        <button
          type="button"
          onClick={onBuy}
          disabled={!inStock}
          className="flex h-14 items-center justify-center gap-3 rounded-xl bg-[#7b2fc4] text-lg font-semibold text-white transition-colors hover:bg-[#6a25ab] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Zap className="size-6" />
          Buy Now
        </button>
      </div>

      {/* Delivery */}
      <button
        type="button"
        onClick={onCheckDelivery}
        className="mt-5 flex items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4 text-left hover:bg-ink-50"
      >
        <span className="flex size-12 items-center justify-center rounded-xl bg-[#f1eafa] text-[#7b2fc4]">
          <PinIcon className="size-6" />
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-ink-900">
            Check delivery charge &amp; time
          </span>
          <span className="block text-sm text-ink-500">
            Choose your location
          </span>
        </span>
        <ChevronRight className="size-5 text-ink-400" />
      </button>

      {/* COD + Returns */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-green-200 bg-green-50 p-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <WalletIcon className="size-6" />
          </span>
          <span>
            <span className="block font-semibold text-ink-900">
              COD Available
            </span>
            <span className="block text-sm text-ink-500">Pay on delivery</span>
          </span>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <BoxIcon className="size-6" />
          </span>
          <span>
            <span className="block font-semibold text-ink-900">
              15-Day Returns
            </span>
            <span className="block text-sm text-ink-500">Easy returns</span>
          </span>
        </div>
      </div>

      {/* Seller */}
      {(product.brand || product.seller) && (
        <Link
          href={product.store_url || "#"}
          className="mt-4 flex items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 hover:bg-blue-50"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <StoreIcon className="size-6" />
          </span>
          <span className="flex-1">
            <span className="block font-semibold text-ink-900">
              {product.seller || product.brand}
            </span>
            {isMall && (
              <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#3b1b5e] px-2 py-0.5 text-xs font-bold text-white">
                <ShieldCheck className="size-3" /> {STORE_NAME} Mall
              </span>
            )}
          </span>
          <ChevronRight className="size-5 text-blue-400" />
        </Link>
      )}

      {/* Buyer protection */}
      <div className="mt-4 flex items-start gap-4 rounded-2xl border border-ink-100 bg-white p-5">
        <ShieldCheck className="size-6 shrink-0 text-green-600" />
        <div>
          <p className="font-semibold text-ink-900">Buyer Protection</p>
          <p className="text-sm text-ink-500">
            Full refund if your item isn&apos;t as described or doesn&apos;t
            arrive.
          </p>
        </div>
      </div>
    </div>
  );
}
