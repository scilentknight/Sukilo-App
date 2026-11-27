import Image from "next/image";
import Link from "next/link";
import { resolveAssetUrl } from "@/lib/api/api";
import { formatPrice } from "@/lib/format";

// products: same shape as the product API. Renders nothing when empty.
export default function MoreFromBrand({
  brand,
  products = [],
  storeHref = "#",
}) {
  if (!products.length) return null;

  return (
    <section className="border-t border-ink-100 bg-[#f8f9fb]">
      <div className="container-page py-12">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-bold text-ink-900">More from {brand}</h2>
          <Link
            href={storeHref}
            className="font-medium text-[#7b2fc4] hover:underline"
          >
            Visit store
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((p) => {
            const img = p.images?.find((i) => i.is_primary) ?? p.images?.[0];
            const src = img ? resolveAssetUrl(img.image_url) : null;
            return (
              <li key={p.id}>
                <Link
                  href={`/products/${p.id}`}
                  className="block overflow-hidden rounded-2xl border border-ink-100 bg-white hover:shadow-md"
                >
                  <div className="relative aspect-square bg-[#f8f9fb]">
                    {src && (
                      <Image
                        src={src}
                        alt={p.name}
                        fill
                        sizes="240px"
                        className="object-contain"
                        unoptimized={src.startsWith("http")}
                      />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-2 text-sm text-ink-800">
                      {p.name}
                    </p>
                    <p className="mt-1 font-bold text-[#ff7f2a]">
                      {formatPrice(p.price, p.currency)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
