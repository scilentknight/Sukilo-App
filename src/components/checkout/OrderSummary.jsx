import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { FREE_DELIVERY_ABOVE } from "@/lib/checkout";

// The submit button points at <form id="checkout-form"> via the `form` attribute,
// so the summary can live in its own column.
export default function OrderSummary({ items, totals, submitting }) {
  const toFree = Math.max(0, FREE_DELIVERY_ABOVE - totals.subtotal);

  return (
    <aside aria-label="Order summary" className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
      <h2 className="mb-4 text-lg font-semibold text-ink-900">Order summary</h2>

      <ul className="max-h-72 divide-y divide-ink-100 overflow-y-auto">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-ink-50">
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="size-full object-contain" />
              )}
              <span className="absolute -right-0 -top-0 flex min-w-5 items-center justify-center rounded-bl-lg bg-ink-700 px-1 text-xs font-semibold text-white">
                {item.qty}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-ink-900">{item.title}</p>
              {item.seller && <p className="text-xs text-ink-500">{item.seller}</p>}
            </div>
            <p className="text-sm font-semibold text-ink-900">{formatPrice(item.price * item.qty)}</p>
          </li>
        ))}
      </ul>

      <dl className="mt-4 grid gap-3 border-t border-ink-100 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-500">Subtotal</dt>
          <dd className="font-medium text-ink-900">{formatPrice(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">Delivery</dt>
          <dd className="font-medium text-ink-900">{totals.delivery === 0 ? "Free" : formatPrice(totals.delivery)}</dd>
        </div>
        <div className="flex justify-between border-t border-ink-100 pt-3 text-lg font-bold text-ink-900">
          <dt>Total</dt>
          <dd className="text-[#ff7f2a]">{formatPrice(totals.total)}</dd>
        </div>
      </dl>

      {toFree > 0 && (
        <p className="mt-3 text-sm text-ink-500">Add {formatPrice(toFree)} more for free delivery.</p>
      )}

      <button
        type="submit"
        form="checkout-form"
        disabled={submitting}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#7b2fc4] text-lg font-semibold text-white transition-colors hover:bg-[#6a25ab] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="size-5 animate-spin" /> Placing order…
          </>
        ) : (
          <>
            <Lock className="size-5" /> Place order · {formatPrice(totals.total)}
          </>
        )}
      </button>

      <p className="mt-4 flex items-start gap-2 text-xs text-ink-500">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-600" />
        Buyer Protection: full refund if your item isn&apos;t as described or doesn&apos;t arrive.
      </p>
    </aside>
  );
}
