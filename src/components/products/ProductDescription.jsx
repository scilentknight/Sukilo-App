// All extras are optional – only sections with data are rendered.
// features: string[]   specs: [{label, value}]   sections: [{title, items: string[]}]   faqs: [{q, a}]
export default function ProductDescription({
  name,
  description,
  features = [],
  specs = [],
  sections = [],
  faqs = [],
}) {
  const paragraphs = (description || "").split(/\n{2,}/).filter(Boolean);
  const h3 = "mb-4 text-xl font-semibold text-ink-900";
  const list = "grid gap-3 pl-6 text-ink-600 list-disc marker:text-ink-200";

  return (
    <section className="border-t border-ink-100 bg-white">
      <div className="container-page py-12">
        <h2 className="text-3xl font-bold text-ink-900">Description</h2>
        <h3 className="mt-8 text-2xl font-bold text-ink-900">{name}</h3>

        <div className="mt-6 grid max-w-5xl gap-4 leading-relaxed text-ink-600">
          {paragraphs.map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>

        {features.length > 0 && (
          <div className="mt-10">
            <h3 className={h3}>Key Features</h3>
            <ul className={list}>
              {features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        {specs.length > 0 && (
          <div className="mt-10">
            <h3 className={h3}>Specifications</h3>
            <dl className="divide-y divide-ink-100 border-y border-ink-100">
              {specs.map((s) => (
                <div
                  key={s.label}
                  className="grid grid-cols-2 gap-4 py-3.5 text-sm sm:text-base"
                >
                  <dt className="font-semibold text-ink-800">{s.label}</dt>
                  <dd className="text-ink-600">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {sections.map((s) => (
          <div key={s.title} className="mt-10">
            <h3 className={h3}>{s.title}</h3>
            <ul className={list}>
              {s.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        ))}

        {faqs.length > 0 && (
          <div className="mt-10">
            <h3 className={h3}>Frequently Asked Questions</h3>
            <div className="grid gap-5 text-ink-700">
              {faqs.map((f) => (
                <div key={f.q}>
                  <p className="font-medium text-ink-900">{f.q}</p>
                  <p className="mt-1 text-ink-600">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
