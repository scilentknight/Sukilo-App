// Label + input/select/textarea + error message.
// Usage: <CheckoutField label="Phone" name="phone" value={..} onChange={..} error={..} required />
// For a select: <CheckoutField as="select" ...><option/>...</CheckoutField>
export default function CheckoutField({
  label,
  name,
  error,
  hint,
  required,
  as: Tag = "input",
  className = "",
  children,
  ...props
}) {
  const id = `co-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-ink-800"
      >
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <Tag
        id={id}
        name={name}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border bg-white px-3.5 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 ${
          Tag === "textarea" ? "py-2.5" : "h-11"
        } ${
          error
            ? "border-red-400 focus:ring-red-200"
            : "border-ink-200 focus:border-[#7b2fc4] focus:ring-[#7b2fc4]/20"
        }`}
        {...props}
      >
        {children}
      </Tag>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
