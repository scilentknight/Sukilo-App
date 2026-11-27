import { ChevronDown, MessageCircleIcon, StarIcon } from "lucide-react";

const EMPTY = {
  average: 0,
  total: 0,
  counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
};

export default function ProductReviews({
  summary = EMPTY,
  reviews = [],
  onWrite,
}) {
  const { average, total, counts } = summary;
  const filled = Math.round(average);

  return (
    <section className="border-t border-ink-100 bg-[#f8f9fb]">
      <div className="container-page py-12">
        <h2 className="text-3xl font-bold text-ink-900">Customer Reviews</h2>

        <div className="mt-8 grid gap-8 rounded-2xl border border-ink-100 bg-white p-6 md:grid-cols-[220px_1fr]">
          <div className="flex flex-col items-center justify-center md:border-r md:border-ink-100 md:pr-8">
            <p className="text-6xl font-black text-ink-900">
              {Number(average).toFixed(1)}
            </p>
            <div className="mt-2 flex gap-1" aria-label={`${average} out of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon
                  key={n}
                  className={`size-6 ${n <= filled ? "text-amber-400" : "text-[#9b92b3]"}`}
                />
              ))}
            </div>
            <p className="mt-2 text-ink-500">
              {total} {total === 1 ? "review" : "reviews"}
            </p>
          </div>

          <div className="grid content-center gap-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const n = counts[star] || 0;
              const pct = total ? (n / total) * 100 : 0;
              return (
                <div
                  key={star}
                  className="flex items-center gap-3 text-ink-600"
                >
                  <span className="w-3 text-right">{star}</span>
                  <StarIcon className="size-5 text-amber-400" />
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e9e6f0]">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right">{n}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <div className="relative">
            <select
              aria-label="Sort reviews"
              className="h-12 appearance-none rounded-lg border border-ink-100 bg-white pl-4 pr-10 text-ink-900"
              defaultValue="recent"
            >
              <option value="recent">Most Recent</option>
              <option value="high">Highest Rated</option>
              <option value="low">Lowest Rated</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" />
          </div>
          <button
            type="button"
            onClick={onWrite}
            className="h-12 rounded-lg border border-[#7b2fc4] bg-white px-6 font-medium text-[#7b2fc4] hover:bg-[#f1eafa]"
          >
            Write a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center text-ink-500">
            <MessageCircleIcon className="size-14 text-ink-300" />
            <p className="text-lg">
              No reviews yet. Be the first to review this product.
            </p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-4">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-ink-100 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-ink-900">{r.author}</p>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon
                        key={n}
                        className={`size-4 ${n <= r.rating ? "text-amber-400" : "text-ink-200"}`}
                      />
                    ))}
                  </div>
                </div>
                {r.title && (
                  <p className="mt-2 font-medium text-ink-800">{r.title}</p>
                )}
                <p className="mt-1 text-ink-600">{r.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
