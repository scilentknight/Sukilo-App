import { MapPin, User } from "lucide-react";
import CheckoutField from "./CheckoutField";
import { PROVINCES } from "@/lib/checkout";

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-2.5 text-lg font-semibold text-ink-900">
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#f1eafa] text-[#7b2fc4]">
          <Icon className="size-5" />
        </span>
        {title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function AddressForm({ form, errors, onChange }) {
  const bind = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => onChange(name, e.target.value),
  });

  return (
    <>
      <Section icon={User} title="Contact information">
        <CheckoutField
          label="Full name"
          required
          autoComplete="name"
          placeholder="e.g. Sita Sharma"
          className="sm:col-span-2"
          {...bind("fullName")}
        />
        <CheckoutField
          label="Mobile number"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="98XXXXXXXX"
          {...bind("phone")}
        />
        <CheckoutField
          label="Email (optional)"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          hint="For your order confirmation."
          {...bind("email")}
        />
      </Section>

      <Section icon={MapPin} title="Delivery address">
        <CheckoutField
          as="select"
          label="Province"
          required
          {...bind("province")}
        >
          <option value="">Select province</option>
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </CheckoutField>
        <CheckoutField
          label="District"
          required
          autoComplete="address-level2"
          placeholder="e.g. Kathmandu"
          {...bind("district")}
        />
        <CheckoutField
          label="Municipality / City"
          required
          autoComplete="address-level3"
          placeholder="e.g. Kathmandu Metropolitan City"
          {...bind("municipality")}
        />
        <CheckoutField
          label="Ward no."
          required
          type="number"
          inputMode="numeric"
          min={1}
          max={35}
          placeholder="1–35"
          {...bind("ward")}
        />
        <CheckoutField
          label="Street / Tole / House no."
          required
          autoComplete="address-line1"
          placeholder="e.g. Baneshwor, near Bijuli Bazar"
          className="sm:col-span-2"
          {...bind("street")}
        />
        <CheckoutField
          label="Landmark (optional)"
          placeholder="e.g. Opposite Himalayan Bank"
          className="sm:col-span-2"
          {...bind("landmark")}
        />
        <CheckoutField
          as="textarea"
          rows={3}
          label="Delivery notes (optional)"
          placeholder="Anything the courier should know?"
          className="sm:col-span-2"
          {...bind("notes")}
        />
      </Section>
    </>
  );
}
