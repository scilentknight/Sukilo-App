export default function InfoField({ label, value }) {
  return (
    <div className="rounded-xl bg-ink-50 px-4 py-3">
      <dt className="mb-0.5 text-xs text-ink-500">{label}</dt>
      <dd className="text-sm font-medium text-ink-800">{value ?? "—"}</dd>
    </div>
  );
}
