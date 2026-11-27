"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

const FREE_DELIVERY_ABOVE = 2000; // NPR – adjust to your policy
const DELIVERY_FEE = 100;         // NPR
const PROMOS = { AFNO10: 0.1 };   // demo codes – validate on the server in production

const npr = (n) => `Rs. ${Math.round(n).toLocaleString("en-IN")}`;

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b4b8a]";
const textBtn = `text-sm text-[#5b4b8a] underline cursor-pointer ${focus}`;
const primaryBtn = `block rounded-[10px] bg-[#5b4b8a] px-5 py-3.5 text-center font-semibold text-white hover:brightness-110 ${focus}`;

export default function CartPage() {
  const { items, ready, subtotal, count, setQty, removeItem, clear } = useCart();
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState(null); // { code, rate }
  const [promoError, setPromoError] = useState("");

  const discount = promo ? subtotal * promo.rate : 0;
  const delivery = items.length === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  const toFree = Math.max(0, FREE_DELIVERY_ABOVE - subtotal);

  function applyPromo(e) {
    e.preventDefault();
    const key = code.trim().toUpperCase();
    if (PROMOS[key]) {
      setPromo({ code: key, rate: PROMOS[key] });
      setPromoError("");
    } else {
      setPromo(null);
      setPromoError("This code isn't valid.");
    }
  }

  const shell = "min-h-screen bg-[#f5f3f8] text-[#1a1523] font-sans";

  if (!ready) return <main className={shell} aria-busy="true" />;

  if (items.length === 0) {
    return (
      <main className={`${shell} px-4 py-8`}>
        <div className="mx-auto mt-24 grid max-w-md justify-items-center gap-3 text-center">
          <h1 className="text-2xl font-semibold">Your cart is empty</h1>
          <p className="mb-3 text-[#77727f]">Add products to your cart and they'll show up here.</p>
          <Link href="/" className={`${primaryBtn} px-8`}>Continue shopping</Link>
        </div>
      </main>
    );
  }

  return (
    <main className={shell}>
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        <header className="mb-6 flex items-baseline justify-between">
          <h1 className="text-[28px] font-semibold tracking-tight">
            Shopping cart{" "}
            <span className="text-lg font-normal text-[#77727f]">
              ({count} {count === 1 ? "item" : "items"})
            </span>
          </h1>
          <button className={textBtn} onClick={clear}>Clear cart</button>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Cart items">
            <ul className="divide-y divide-[#e6e3ea] rounded-xl border border-[#e6e3ea] bg-white">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-5 sm:grid-cols-[96px_minmax(0,1fr)_auto_140px] sm:gap-5"
                >
                  <Link
                    href={item.href || "#"}
                    className="row-span-2 block size-[72px] overflow-hidden rounded-lg bg-[#f5f3f8] sm:row-span-1 sm:size-24"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.title} className="size-full object-cover" />
                  </Link>

                  <div className="grid justify-items-start gap-1">
                    <Link
                      href={item.href || "#"}
                      className={`font-semibold leading-snug text-[#1a1523] hover:underline ${focus}`}
                    >
                      {item.title}
                    </Link>
                    {item.seller && <p className="text-sm text-[#77727f]">Sold by {item.seller}</p>}
                    {item.stock != null && item.stock <= 5 && (
                      <p className="text-sm text-[#c0392b]">Only {item.stock} left</p>
                    )}
                    <button className={textBtn} onClick={() => removeItem(item.id)}>Remove</button>
                  </div>

                  <div
                    className="col-start-2 inline-flex w-fit items-center overflow-hidden rounded-lg border border-[#e6e3ea] sm:col-start-auto"
                    role="group"
                    aria-label={`Quantity for ${item.title}`}
                  >
                    <button
                      onClick={() => setQty(item.id, item.qty - 1)}
                      disabled={item.qty <= 1}
                      aria-label="Decrease quantity"
                      className="size-9 bg-white text-lg hover:bg-[#f5f3f8] disabled:cursor-not-allowed disabled:text-[#bbb6c2] disabled:hover:bg-white"
                    >
                      −
                    </button>
                    <span className="min-w-10 text-center font-semibold" aria-live="polite">{item.qty}</span>
                    <button
                      onClick={() => setQty(item.id, item.qty + 1)}
                      disabled={item.stock != null && item.qty >= item.stock}
                      aria-label="Increase quantity"
                      className="size-9 bg-white text-lg hover:bg-[#f5f3f8] disabled:cursor-not-allowed disabled:text-[#bbb6c2] disabled:hover:bg-white"
                    >
                      +
                    </button>
                  </div>

                  <div className="col-start-2 grid gap-0.5 sm:col-start-auto sm:text-right">
                    <strong>{npr(item.price * item.qty)}</strong>
                    {item.qty > 1 && <small className="text-[13px] text-[#77727f]">{npr(item.price)} each</small>}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <aside
            className="rounded-xl border border-[#e6e3ea] bg-white p-6 lg:sticky lg:top-6"
            aria-label="Order summary"
          >
            <h2 className="mb-3 text-xl font-semibold">Order summary</h2>
            <p className="mb-4 text-sm text-[#77727f]">
              {toFree > 0 ? `Add ${npr(toFree)} more for free delivery.` : "You've got free delivery."}
            </p>

            <dl className="mb-5 grid gap-3">
              <div className="flex justify-between">
                <dt className="text-[#77727f]">Subtotal</dt>
                <dd className="font-medium">{npr(subtotal)}</dd>
              </div>
              {promo && (
                <div className="flex justify-between">
                  <dt className="text-[#77727f]">Discount ({promo.code})</dt>
                  <dd className="font-medium">− {npr(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#77727f]">Delivery</dt>
                <dd className="font-medium">{delivery === 0 ? "Free" : npr(delivery)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#e6e3ea] pt-3 text-lg font-bold">
                <dt>Total</dt>
                <dd>{npr(total)}</dd>
              </div>
            </dl>

            <form className="mb-5" onSubmit={applyPromo}>
              <label htmlFor="promo" className="mb-1.5 block text-sm">Promo code</label>
              <div className="flex gap-2">
                <input
                  id="promo"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter code"
                  className={`h-10 min-w-0 flex-1 rounded-lg border border-[#e6e3ea] px-3 ${focus}`}
                />
                <button
                  type="submit"
                  className={`h-10 rounded-lg border border-[#5b4b8a] bg-white px-4 font-semibold text-[#5b4b8a] hover:bg-[#f5f3f8] ${focus}`}
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="mt-1.5 text-[13px] text-[#c0392b]">{promoError}</p>}
            </form>

            <Link href="/checkout" className={primaryBtn}>Proceed to checkout</Link>
            <p className="mt-3 text-center text-[13px] text-[#77727f]">
              Pay with Cash on Delivery, eSewa, Khalti or MyPay.
            </p>
            <Link href="/" className={`mt-3 block text-center text-sm text-[#5b4b8a] ${focus}`}>
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}