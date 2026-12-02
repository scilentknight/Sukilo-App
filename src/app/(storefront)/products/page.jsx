// "use client";

// import { useEffect, useState, useCallback } from "react";
// import { useSearchParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import ProductGrid from "@/components/products/ProductGrid";
// import { listProducts, listCategories } from "@/services/product.service";
// import { Alert, EmptyState } from "@/components/ui";
// import { Suspense } from "react";

// function ProductsContent() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
//   const category = searchParams.get("category") || "";
//   const q = searchParams.get("q") || "";
//   const page = parseInt(searchParams.get("page") || "1", 10);
//   const LIMIT = 12;

//   const [products, setProducts] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [total, setTotal] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     let active = true;
//     const skip = (page - 1) * LIMIT;
//     listProducts({
//       skip,
//       limit: LIMIT,
//       category: category || undefined,
//       q: q || undefined,
//     })
//       .then((data) => {
//         if (!active) return;
//         if (Array.isArray(data)) {
//           setProducts(data);
//           setTotal(data.length);
//         } else {
//           setProducts(data?.items ?? []);
//           setTotal(data?.total ?? data?.items?.length ?? 0);
//         }
//       })
//       .catch((e) => {
//         if (active) setError(e.message);
//       })
//       .finally(() => {
//         if (active) setLoading(false);
//       });
//     return () => {
//       active = false;
//     };
//   }, [category, q, page]);

//   useEffect(() => {
//     listCategories()
//       .then((data) => setCategories(data?.items ?? []))
//       .catch(() => {});
//   }, []);

//   function navigate(params) {
//     const current = new URLSearchParams(searchParams.toString());
//     for (const [k, v] of Object.entries(params)) {
//       if (v) current.set(k, v);
//       else current.delete(k);
//     }
//     router.push(`/products?${current.toString()}`);
//   }

//   const totalPages = Math.ceil(total / LIMIT) || 1;

//   return (
//     <div className="container-page py-8">
//       <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
//         <div>
//           <h1 className="text-2xl font-bold text-ink-800">
//             {q ? `Results for "${q}"` : category || "All Products"}
//           </h1>
//           {!loading && (
//             <p className="text-sm text-ink-500 mt-1">
//               {total > 0
//                 ? `${total} product${total !== 1 ? "s" : ""}`
//                 : "No products found"}
//             </p>
//           )}
//         </div>

//         {/* Filters */}
//         <div className="flex flex-wrap gap-2">
//           <select
//             value={category}
//             onChange={(e) => navigate({ category: e.target.value, page: "1" })}
//             className="rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-700 bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
//           >
//             <option value="">All Categories</option>
//             {categories.map((c) => (
//               <option key={c.name} value={c.name}>
//                 {c.name} ({c.count})
//               </option>
//             ))}
//           </select>
//           {(category || q) && (
//             <button
//               onClick={() => navigate({ category: "", q: "", page: "1" })}
//               className="px-3 py-2 text-sm rounded-lg border border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
//             >
//               Clear filters
//             </button>
//           )}
//         </div>
//       </div>

//       {error && (
//         <Alert type="error" className="mb-6">
//           {error}
//         </Alert>
//       )}

//       {!loading && products.length === 0 && !error ? (
//         <EmptyState
//           title="No products found"
//           description="Try changing your filters or search terms."
//           action={
//             <Link
//               href="/products"
//               className="px-5 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
//             >
//               View all products
//             </Link>
//           }
//         />
//       ) : (
//         <ProductGrid products={products} isLoading={loading} columns={4} />
//       )}

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="mt-10 flex items-center justify-center gap-2">
//           <button
//             disabled={page <= 1}
//             onClick={() => navigate({ page: String(page - 1) })}
//             className="px-4 py-2 text-sm rounded-lg border border-ink-200 hover:bg-ink-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
//           >
//             ← Previous
//           </button>
//           <span className="text-sm text-ink-500">
//             Page {page} of {totalPages}
//           </span>
//           <button
//             disabled={page >= totalPages}
//             onClick={() => navigate({ page: String(page + 1) })}
//             className="px-4 py-2 text-sm rounded-lg border border-ink-200 hover:bg-ink-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
//           >
//             Next →
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default function ProductsPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="container-page py-16 text-center text-ink-500">
//           Loading products…
//         </div>
//       }
//     >
//       <ProductsContent />
//     </Suspense>
//   );
// }

"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronDown, ShieldCheck } from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
// import * as productService from "@/services/product.service";
import { listBrands } from "@/services/brand.service";
import { listCategories } from "@/services/category.service";
import { Alert, EmptyState } from "@/components/ui";

const LIMIT = 12;
const LOAD_MORE_COUNT = 4; // skeleton cards shown while loading more

const SORTS = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

/* ------------------------------ Small pieces ------------------------------ */

function FilterList({ title, items, selected, onSelect, allLabel }) {
  if (!items.length) return null;
  return (
    <div className="mt-8">
      <h3 className="mb-3 text-lg font-medium text-gray-900">{title}</h3>
      <div className="max-h-[290px] overflow-y-auto [scrollbar-width:thin]">
        <ul className="grid gap-1 pr-3">
          {allLabel && (
            <li>
              <FilterItem
                active={!selected}
                onClick={() => onSelect("")}
                label={allLabel}
              />
            </li>
          )}
          {items.map((name) => (
            <li key={name}>
              <FilterItem
                active={selected === name}
                onClick={() => onSelect(selected === name ? "" : name)}
                label={name}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FilterItem({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full rounded-md px-3 py-3 text-left text-lg transition-colors ${
        active
          ? "bg-[#f3eaf8] font-medium text-[#6b2d8f]"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
      }`}
    >
      {label}
    </button>
  );
}

function getPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1]);
  const nums = [...set]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, i) => {
    const prev = nums[i - 1];
    if (i > 0 && n - prev === 2) out.push(prev + 1);
    else if (i > 0 && n - prev > 2) out.push(`gap-${i}`);
    out.push(n);
  });
  return out;
}

function Pagination({ page, totalPages, onChange }) {
  const base =
    "flex h-[54px] min-w-[54px] items-center justify-center rounded-lg border px-4 text-lg transition-colors";
  return (
    <nav
      aria-label="Pagination"
      className="mt-14 flex flex-wrap items-center justify-center gap-3"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={`${base} border-gray-200 bg-white text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-white`}
      >
        Prev
      </button>

      {getPages(page, totalPages).map((n) =>
        typeof n === "number" ? (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-current={n === page ? "page" : undefined}
            className={`${base} ${
              n === page
                ? "border-[#6b2d8f] bg-[#f3eaf8] font-medium text-[#6b2d8f]"
                : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
            }`}
          >
            {n}
          </button>
        ) : (
          <span key={n} className="px-2 text-lg text-gray-400" aria-hidden>
            …
          </span>
        ),
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={`${base} border-gray-200 bg-white text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-white`}
      >
        Next
      </button>
    </nav>
  );
}

/* --------------------------------- Page ---------------------------------- */

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "relevance";
  const mall = searchParams.get("mall") === "1";
  const urlPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(urlPage); // last page that is loaded
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const reqId = useRef(0);

  // One function that knows how to fetch any page for the current filters.
  const fetchPage = useCallback(
    async (pageNum) => {
      const skip = (pageNum - 1) * LIMIT;
      const res = await listBrands({
        skip,
        limit: LIMIT,
        category: category || undefined,
        brand: brand || undefined,
        q: q || undefined,
        sort: sort !== "relevance" ? sort : undefined,
        mall: mall ? true : undefined,
      });
      const items = Array.isArray(res)
        ? res
        : (res?.items ?? res?.data?.items ?? []);
      const t = Array.isArray(res)
        ? undefined
        : (res?.total ?? res?.data?.total);
      const total =
        t ?? skip + items.length + (items.length >= LIMIT ? LIMIT : 0);
      return { items, total };
    },
    [category, brand, q, sort, mall],
  );

  // Fresh load: filters changed, or a page number was clicked.
  useEffect(() => {
    const id = ++reqId.current;
    fetchPage(urlPage)
      .then(({ items, total }) => {
        if (id !== reqId.current) return;
        setProducts(items);
        setTotal(total);
        setPage(urlPage);
        setError(null);
        setMoreError(false);
      })
      .catch((e) => {
        if (id === reqId.current) setError(e.message);
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false);
      });
  }, [fetchPage, urlPage, reloadKey]);

  // Sidebar lists (brand list is optional: only used if the service has it)
  useEffect(() => {
    listCategories()
      .then((d) => setCategories((d?.items ?? []).map((c) => c.name)))
      .catch(() => {});
    listBrands?.()
      .then((d) => {
        const list = Array.isArray(d) ? d : (d?.items ?? []);
        setBrands(list.map((b) => b?.name ?? b).filter(Boolean));
      })
      .catch(() => {});
  }, []);

  // Change a filter: reset to page 1
  function navigate(params) {
    const current = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(params)) {
      if (v) current.set(k, v);
      else current.delete(k);
    }
    current.delete("page");
    setLoading(true);
    router.push(`/products?${current.toString()}`);
  }

  // Click a page number: replace the list with that page
  function goToPage(n) {
    const current = new URLSearchParams(searchParams.toString());
    if (n > 1) current.set("page", String(n));
    else current.delete("page");
    setLoading(true);
    setReloadKey((k) => k + 1);
    router.replace(`/products?${current.toString()}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Load more: add the next page under the current products
  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true);
    setMoreError(false);
    try {
      const next = page + 1;
      const { items, total: t } = await fetchPage(next);
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p.id ?? p._id));
        return [...prev, ...items.filter((p) => !seen.has(p.id ?? p._id))];
      });
      setPage(next);
      if (t != null) setTotal(t);
    } catch {
      setMoreError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const hasFilters = category || brand || q || mall || sort !== "relevance";
  const title = q ? `Results for "${q}"` : category || "All Products";

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <div className="mx-auto max-w-[1650px] px-4 py-8 sm:px-6 lg:px-12">
        {/* Title + Mall toggle */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-[40px] sm:leading-[1.1]">
            {title}
          </h1>
          <button
            type="button"
            aria-pressed={mall}
            onClick={() => navigate({ mall: mall ? "" : "1" })}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-6 py-3 text-lg font-semibold transition-colors ${
              mall
                ? "border-[#6b2d8f] bg-[#f3eaf8] text-[#6b2d8f]"
                : "border-gray-200 bg-white text-gray-900 hover:bg-gray-50"
            }`}
          >
            <ShieldCheck size={22} aria-hidden="true" />
            Mall
          </button>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[300px_1fr] lg:gap-12 xl:grid-cols-[380px_1fr]">
          {/* Sidebar */}
          <aside className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-gray-900">Filters</h2>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      category: "",
                      brand: "",
                      q: "",
                      mall: "",
                      sort: "",
                    })
                  }
                  className="text-sm font-medium text-[#6b2d8f] hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            <FilterList
              title="Category"
              items={categories}
              selected={category}
              onSelect={(v) => navigate({ category: v })}
              allLabel="All Categories"
            />

            <FilterList
              title="Brand"
              items={brands}
              selected={brand}
              onSelect={(v) => navigate({ brand: v })}
            />

            <div className="mt-8">
              <label
                htmlFor="sort-by"
                className="mb-3 block text-lg font-medium text-gray-900"
              >
                Sort By
              </label>
              <div className="relative">
                <select
                  id="sort-by"
                  value={sort}
                  onChange={(e) =>
                    navigate({
                      sort:
                        e.target.value === "relevance" ? "" : e.target.value,
                    })
                  }
                  className="h-14 w-full appearance-none rounded-lg border border-gray-200 bg-white px-4 pr-12 text-lg text-gray-900 outline-none focus:border-[#6b2d8f] focus:ring-2 focus:ring-[#6b2d8f]/20"
                >
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-700"
                />
              </div>
            </div>
          </aside>

          {/* Products */}
          <div className="min-w-0">
            {error && (
              <Alert type="error" className="mb-6">
                {error}
              </Alert>
            )}

            {!loading && products.length === 0 && !error ? (
              <EmptyState
                title="No products found"
                description="Try changing your filters or search terms."
                action={
                  <Link
                    href="/products"
                    className="rounded-lg bg-[#6b2d8f] px-5 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    View all products
                  </Link>
                }
              />
            ) : (
              <ProductGrid
                products={products}
                isLoading={loading}
                columns={4}
                extraSkeletons={loadingMore ? LOAD_MORE_COUNT : 0}
              />
            )}

            {!loading && products.length > 0 && (
              <>
                {page < totalPages && (
                  <div className="mt-12 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="rounded-lg border border-[#6b2d8f] bg-white px-10 py-4 text-xl font-medium text-[#6b2d8f] transition-colors hover:bg-[#6b2d8f] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b2d8f] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white disabled:hover:text-[#6b2d8f]"
                    >
                      {loadingMore ? "Loading..." : "Load More products"}
                    </button>
                    {moreError && (
                      <p className="text-sm text-red-600">
                        Couldn't load more products. Please try again.
                      </p>
                    )}
                  </div>
                )}

                {totalPages > 1 && (
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onChange={goToPage}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-gray-500">Loading products…</div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
