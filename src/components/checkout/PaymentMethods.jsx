import { Banknote, CreditCard } from "lucide-react";
import { PAYMENT_METHODS } from "@/lib/checkout";

const BADGE = {
  esewa: { letter: "e", cls: "bg-[#60bb46] text-white" },
  khalti: { letter: "K", cls: "bg-[#5d2e8e] text-white" },
  mypay: { letter: "M", cls: "bg-[#2563eb] text-white" },
};

export default function PaymentMethods({ value, onChange, error }) {
  const selected = PAYMENT_METHODS.find((m) => m.id === value);

  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-2.5 text-lg font-semibold text-ink-900">
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#f1eafa] text-[#7b2fc4]">
          <CreditCard className="size-5" />
        </span>
        Payment method
      </h2>

      <div
        role="radiogroup"
        aria-label="Payment method"
        className="grid gap-3 sm:grid-cols-2"
      >
        {PAYMENT_METHODS.map((m) => {
          const badge = BADGE[m.id];
          return (
            <label key={m.id} className="block cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                value={m.id}
                checked={value === m.id}
                onChange={() => onChange("paymentMethod", m.id)}
                className="peer sr-only"
              />
              <div className="flex items-center gap-3 rounded-xl border-2 border-ink-100 p-4 transition-colors hover:border-ink-300 peer-checked:border-[#7b2fc4] peer-checked:bg-[#f9f5fe] peer-focus-visible:ring-2 peer-focus-visible:ring-[#7b2fc4]/40">
                {badge ? (
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-lg font-bold ${badge.cls}`}
                  >
                    {badge.letter}
                  </span>
                ) : (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
                    <Banknote className="size-5" />
                  </span>
                )}
                <span>
                  <span className="block font-semibold text-ink-900">
                    {m.label}
                  </span>
                  <span className="block text-sm text-ink-500">
                    {m.description}
                  </span>
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {selected?.online && (
        <p className="mt-4 text-sm text-ink-500">
          You&apos;ll be redirected to {selected.label} to complete your payment
          after placing the order.
        </p>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </section>
  );
}
