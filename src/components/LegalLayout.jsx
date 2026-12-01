import Link from "next/link";
import BackButton from "./ui/BackButton";

export const LEGAL = {
  brand: "Sukilo",
  legalName: "Sukilo",
  email: "support@sukilo.com",
  phone: "+977-XXXXXXXXXX",
  address: "Your business address, City, Country",
  country: "Nepal",
  lastUpdated: "November 30, 2026",
};

export default function LegalLayout({ title, intro, sections }) {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-800">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav
            aria-label="Legal pages"
            className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
          >
            <Link
              href="/"
              className="font-semibold text-stone-900 hover:underline"
            >
              {LEGAL.brand}
            </Link>
            <Link
              href="/terms"
              className="text-stone-600 hover:text-stone-900 hover:underline"
            >
              Terms and Conditions
            </Link>
            <Link
              href="/privacy"
              className="text-stone-600 hover:text-stone-900 hover:underline"
            >
              Privacy Policy
            </Link>
          </nav>
          <BackButton />
        </div>

        <header className="max-w-3xl border-b border-stone-200 pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            Last updated {LEGAL.lastUpdated}
          </p>
          <p className="mt-5 text-base leading-7 text-stone-700">{intro}</p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <p className="mb-3 text-sm font-semibold text-stone-900">
              On this page
            </p>
            <ol className="space-y-2 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-stone-600 hover:text-stone-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="max-w-3xl space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-8">
                <h2 className="text-xl font-semibold text-stone-900">
                  {i + 1}. {s.title}
                </h2>
                <div className="mt-3 space-y-3 text-[0.97rem] leading-7 text-stone-700 [&_a]:text-emerald-800 [&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
                  {s.content}
                </div>
              </section>
            ))}
          </article>
        </div>

        <footer className="mt-16 border-t border-stone-200 pt-6 text-sm text-stone-500">
          © {new Date().getFullYear()} {LEGAL.legalName}. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
