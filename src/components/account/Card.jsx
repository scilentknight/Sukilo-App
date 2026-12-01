export default function Card({ title, children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-ink-100 bg-white p-6 shadow-sm ${className}`}
    >
      {title && (
        <h2 className="mb-4 text-base font-semibold text-ink-800">{title}</h2>
      )}
      {children}
    </div>
  );
}
