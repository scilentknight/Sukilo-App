"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Lock, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/services/orders.service";
import { Alert, Skeleton } from "@/components/ui";
import { EMPTY_FORM, calcTotals, normalizePhone, validateCheckout } from "@/lib/checkout";
import AddressForm from "@/components/checkout/AddressForm";
import PaymentMethods from "@/components/checkout/PaymentMethods";
import OrderSummary from "@/components/checkout/OrderSummary";

const ADDRESS_KEY = "sukilo-checkout-address";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, ready, subtotal } = useCart();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Pre-fill the last used address (notes and payment are not remembered)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ADDRESS_KEY) || "null");
      if (saved) setForm((f) => ({ ...f, ...saved }));
    } catch {}
  }, []);

  function handleChange(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }

  const totals = calcTotals(subtotal);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const found = validateCheckout(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const { notes, paymentMethod, ...address } = form;
      try {
        localStorage.setItem(ADDRESS_KEY, JSON.stringify(address));
      } catch {}

      // Field names are a guess – match them to your backend.
      const order = await createOrder({
        currency: "NPR",
        payment_method: paymentMethod,
        notes: notes.trim() || undefined,
        contact: {
          full_name: form.fullName.trim(),
          phone: normalizePhone(form.phone),
          email: form.email.trim() || undefined,
        },
        shipping_address: {
          province: form.province,
          district: form.district.trim(),
          municipality: form.municipality.trim(),
          ward: Number(form.ward),
          street: form.street.trim(),
          landmark: form.landmark.trim() || undefined,
        },
        items: items.map((i) => ({ product_id: i.id, quantity: i.qty, unit_price: i.price })),
      });

      // Wallet payments: go to the gateway. The cart is cleared on the success page.
      if (order?.payment_url) {
        window.location.assign(order.payment_url);
        return;
      }
      router.push(`/checkout/success?order=${encodeURIComponent(order?.id ?? order?.order_number ?? "")}`);
    } catch (err) {
      setSubmitError(err.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  if (!ready) {
    return (
      <div className="container-page py-10">
        <Skeleton className="mb-8 h-9 w-48" />
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="grid gap-6">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <ShoppingBag className="mx-auto mb-4 size-14 text-ink-300" />
        <h1 className="mb-2 text-2xl font-bold text-ink-900">Your cart is empty</h1>
        <p className="mb-6 text-ink-500">Add something to your cart before checking out.</p>
        <Link href="/products" className="inline-block rounded-lg bg-[#7b2fc4] px-6 py-3 font-semibold text-white hover:bg-[#6a25ab]">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#f8f9fb]">
      <div className="container-page py-8 sm:py-10">
        <Link href="/cart" className="mb-4 inline-flex items-center gap-1 text-ink-500 hover:text-ink-800">
          <ChevronLeft className="size-4" /> Back to cart
        </Link>

        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-ink-900">Checkout</h1>
          <p className="flex items-center gap-1.5 text-sm text-ink-500">
            <Lock className="size-4" /> Secure checkout
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
          <form id="checkout-form" onSubmit={handleSubmit} noValidate className="grid gap-6">
            {submitError && <Alert type="error">{submitError}</Alert>}

            <AddressForm form={form} errors={errors} onChange={handleChange} />
            <PaymentMethods value={form.paymentMethod} onChange={handleChange} error={errors.paymentMethod} />
          </form>

          <OrderSummary items={items} totals={totals} submitting={submitting} />
        </div>
      </div>
    </div>
  );
}