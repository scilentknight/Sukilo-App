// import ProductCard from "./ProductCard";
// import { Skeleton } from "@/components/ui";

// /** Renders a responsive product grid with loading skeletons. */
// export default function ProductGrid({ products, isLoading, columns = 4 }) {
//   const colClass = {
//     2: "grid-cols-2",
//     3: "grid-cols-2 sm:grid-cols-3",
//     4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
//   }[columns] ?? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

//   if (isLoading) {
//     return (
//       <div className={`grid ${colClass} gap-4`}>
//         {Array.from({ length: 8 }).map((_, i) => (
//           <div key={i} className="rounded-xl overflow-hidden border border-ink-100">
//             <Skeleton className="aspect-square w-full" />
//             <div className="p-3 flex flex-col gap-2">
//               <Skeleton className="h-3 w-16" />
//               <Skeleton className="h-4 w-full" />
//               <Skeleton className="h-4 w-3/4" />
//               <Skeleton className="h-5 w-20 mt-1" />
//             </div>
//           </div>
//         ))}
//       </div>
//     );
//   }

//   if (!products?.length) return null;

//   return (
//     <div className={`grid ${colClass} gap-4`}>
//       {products.map((product) => (
//         <ProductCard key={product.id} product={product} />
//       ))}
//     </div>
//   );
// }

import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui";
import { normalizeProduct, money } from "@/lib/normalizeProduct";

function MallBadge() {
  return (
    <span className="mr-2 inline-flex items-center gap-1 rounded bg-[#3b1055] px-2 py-0.5 align-middle text-sm font-bold leading-5 text-white">
      <ShieldCheck size={14} aria-hidden="true" />
      Mall
    </span>
  );
}

function Card({ p }) {
  return (
    <Link
      href={`/products/${p.id}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-200 hover:shadow-md"
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-white">
        {p.image ? (
          <Image
            src={p.image}
            alt={p.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gray-100 text-sm text-gray-400">
            No image
          </div>
        )}
        {p.discount > 0 && (
          <span className="absolute left-0 top-3 rounded-r bg-[#bf3a0c] px-2.5 py-1.5 text-base font-semibold leading-none text-white">
            -{p.discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        {p.brand && (
          <div className="mb-1 text-base leading-6 text-gray-500">
            {p.brand}
          </div>
        )}

        <h3 className="line-clamp-2 text-lg font-medium leading-7 text-gray-900 transition-colors group-hover:text-[#6b2d8f]">
          {p.isMall && <MallBadge />}
          {p.name}
        </h3>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-bold leading-8 text-gray-900">
              {money(p.price, p.currency)}
            </span>
            {p.oldPrice > 0 && (
              <span className="text-base text-gray-400 line-through">
                {money(p.oldPrice, p.currency)}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-base text-gray-500">
            <span className="truncate">{p.category}</span>
            <span
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap ${
                p.inStock ? "text-green-600" : "text-red-600"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  p.inStock ? "bg-green-500" : "bg-red-500"
                }`}
              />
              {p.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <Skeleton className="aspect-square w-full" />
      <div className="flex flex-col gap-3 p-5">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="mt-2 h-7 w-28" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}

/**
 * Responsive product grid.
 * - products: raw items from the API (normalised here)
 * - isLoading: show a full set of skeletons
 * - extraSkeletons: skeletons shown after the cards while "Load more" runs
 */
export default function ProductGrid({
  products,
  isLoading,
  columns = 4,
  extraSkeletons = 0,
}) {
  const colClass =
    {
      2: "grid-cols-2",
      3: "grid-cols-2 md:grid-cols-3",
      4: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
    }[columns] ?? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

  if (isLoading) {
    return (
      <div className={`grid ${colClass} gap-6`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!products?.length) return null;

  return (
    <div className={`grid ${colClass} gap-6`}>
      {products.map((raw) => {
        const p = normalizeProduct(raw);
        return <Card key={p.id} p={p} />;
      })}
      {Array.from({ length: extraSkeletons }).map((_, i) => (
        <SkeletonCard key={`s${i}`} />
      ))}
    </div>
  );
}
