import Link from "next/link";

export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-ink-800">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-ink-500">{text}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-5 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
