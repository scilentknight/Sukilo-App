import { useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkle, Heart } from "lucide-react";
import { getWishlist, toggleWishlist } from "@/lib/wishlist";
import { listProducts } from "@/services/product.service";
import Link from "next/link";
import Image from "next/image";
const pick = (...vals) =>
  vals.find((v) => v !== undefined && v !== null && v !== "");

function normalizeProduct(raw) {
  const price = Number(pick(raw.price, raw.sellingPrice, raw.salePrice, 0));
  const oldPrice = Number(
    pick(raw.oldPrice, raw.originalPrice, raw.compareAtPrice, raw.mrp, 0),
  );

  let discount = Number(
    pick(raw.discount, raw.discountPercent, raw.discountPercentage, 0),
  );
  if (!discount && oldPrice > price && price > 0) {
    discount = Math.round(((oldPrice - price) / oldPrice) * 100);
  }

  // images: [{ image_url, is_primary }] -> use the primary one, else the first
  const imgs = Array.isArray(raw.images) ? raw.images : [];
  const primary = imgs.find((i) => i?.is_primary) ?? imgs[0];
  const img = pick(
    primary?.image_url,
    primary?.url,
    primary,
    raw.image_url,
    raw.image,
    raw.thumbnail,
  );
  const stockQty = pick(raw.stock, raw.quantity, raw.stockQuantity);

  return {
    id: pick(raw.id, raw._id),
    brand: pick(raw.brand?.name, raw.brand),
    name: pick(raw.name, raw.title, ""),
    price,
    oldPrice: oldPrice > price ? oldPrice : 0,
    discount,
    category: pick(raw.category?.name, raw.category, ""),
    inStock: pick(
      raw.inStock,
      raw.in_stock,
      stockQty !== undefined ? Number(stockQty) > 0 : true,
    ),
    image: typeof img === "string" ? img : "",
    currency: raw.currency,
  };
}

function extractList(res) {
  if (Array.isArray(res)) return res;
  const d = res?.data ?? res;
  if (Array.isArray(d)) return d;
  return d?.products ?? d?.items ?? d?.results ?? [];
}

const SYMBOLS = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };
const money = (n, currency) => {
  const value = Number(n).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  if (!currency || currency === "NPR") return `Rs. ${value}`;
  return `${SYMBOLS[currency] ?? currency + " "}${value}`;
};

function ProductCard({ p }) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [heartAnimating, setHeartAnimating] = useState(false);

  useEffect(() => {
    const checkWishlist = () => {
      const wishlist = getWishlist();

      setIsWishlisted(
        wishlist.some((item) => String(item.id) === String(p.id)),
      );
    };

    checkWishlist();

    window.addEventListener("sukilo:wishlist-updated", checkWishlist);

    return () => {
      window.removeEventListener("sukilo:wishlist-updated", checkWishlist);
    };
  }, [p.id]);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const added = toggleWishlist(p);

    setIsWishlisted(added);

    if (added) {
      setHeartAnimating(false);

      requestAnimationFrame(() => {
        setHeartAnimating(true);
      });

      setTimeout(() => {
        setHeartAnimating(false);
      }, 450);
    }
  };

  if (!p.image) return null;

  return (
    <Link
      href={`/products/${p.id}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow duration-200"
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-gray-100">
        <Image
          src={p.image}
          alt={p.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-200 hover:scale-110 active:scale-90"
        >
          <Heart
            className={`h-5 w-5 transition-colors duration-200 ${
              isWishlisted
                ? "fill-red-500 text-red-500"
                : "text-gray-500 hover:text-red-500"
            } ${heartAnimating ? "animate-heart-pop" : ""}`}
          />
        </button>

        {p.discount > 0 && (
          <span className="absolute left-[9px] top-[9px] rounded bg-[#bf3a0c] px-2 py-[5px] text-[15px] font-semibold leading-none text-white">
            -{p.discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-[15px] pb-[14px] pt-[14px]">
        {p.brand && (
          <div className="mb-[3px] text-[15px] leading-5 text-gray-500">
            {p.brand}
          </div>
        )}

        <h3 className="line text-[14px] font-medium leading-[23px] text-gray-900 transition-colors group-hover:text-[#6b2d8f]">
          {p.name}
        </h3>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold leading-7 text-gray-900">
              {money(p.price, p.currency)}
            </span>

            {p.oldPrice > 0 && (
              <span className="text-sm text-gray-400 line-through">
                {money(p.oldPrice, p.currency)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 text-[15px] text-gray-500">
            <span className="truncate">{p.category}</span>

            <span
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap ${
                p.inStock ? "text-green-600" : "text-red-600"
              }`}
            >
              <span
                className={`h-[7px] w-[7px] rounded-full ${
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
    <div className="animate-pulse overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="aspect-square bg-gray-200" />
      <div className="space-y-3 p-[15px]">
        <div className="h-4 w-1/3 rounded bg-gray-200" />
        <div className="h-5 w-full rounded bg-gray-200" />
        <div className="h-5 w-2/3 rounded bg-gray-200" />
        <div className="h-6 w-1/2 rounded bg-gray-200" />
        <div className="h-4 w-full rounded bg-gray-200" />
      </div>
    </div>
  );
}

const INITIAL_COUNT = 8;
const LOAD_MORE_COUNT = 4;

const buildParams = ({ offset, limit }) => ({ skip: offset, limit });

const paramsFromNext = (next) => {
  try {
    return Object.fromEntries(new URL(next, "http://x").searchParams);
  } catch {
    return null;
  }
};

export default function ForYouSection({ viewAllHref = "/products" }) {
  const [items, setItems] = useState([]);
  const [shown, setShown] = useState(INITIAL_COUNT);
  const [serverMore, setServerMore] = useState(false);
  const [status, setStatus] = useState("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const nextParams = useRef(null);

  async function fetchBatch(known, limit) {
    const params = buildParams({
      offset: known.length,
      limit,
    });

    const res = await listProducts(params);
    const list = extractList(res).map(normalizeProduct);

    const data = res?.data && !Array.isArray(res.data) ? res.data : res;

    const seen = new Set(known.map((p) => p.id));

    const fresh = list.filter((p) => p.id !== undefined && !seen.has(p.id));

    const total = Number(data?.total ?? 0);

    const more =
      total > 0 ? known.length + fresh.length < total : list.length >= limit;

    return { fresh, more };
  }

  // Page load: first 8
  useEffect(() => {
    let cancelled = false;
    fetchBatch([], INITIAL_COUNT)
      .then(({ fresh, more }) => {
        if (cancelled) return;
        setItems(fresh);
        setServerMore(more);
        setStatus("success");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLoadMore() {
    if (loadingMore) return;
    setMoreError(false);

    const target = shown + LOAD_MORE_COUNT;
    if (items.length >= target || !serverMore) {
      setShown(target);
      return;
    }

    setLoadingMore(true);
    try {
      const { fresh, more } = await fetchBatch(items, LOAD_MORE_COUNT);
      setItems((prev) => [...prev, ...fresh]);
      setServerMore(more);
      setShown(target);
    } catch {
      setMoreError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  const visible = items.slice(0, shown);
  const hasMore = shown < items.length || serverMore;

  return (
    <section className="bg-[#f8f9fc] px-6 py-8 font-sans">
      <div className="mx-auto max-w-[1650px]">
        <div className="mb-7 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold leading-tight text-gray-900">
              For You
            </h2>
            <p className="mt-1 text-lg text-gray-600">
              Products picked just for you
            </p>
          </div>
          <a
            href={viewAllHref}
            className="mt-3 flex items-center gap-1 text-sm font-medium text-[#6b2d8f] hover:underline"
          >
            View All
            <ArrowRight size={18} />
          </a>
        </div>

        {status === "error" && (
          <p className="py-10 text-center text-gray-600">
            Couldn't load products.
          </p>
        )}
        {status === "success" && items.length === 0 && (
          <p className="py-10 text-center text-gray-600">
            No products to show right now.
          </p>
        )}

        {status === "loading" && (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: INITIAL_COUNT }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {status === "success" && items.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {visible.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
              {loadingMore &&
                Array.from({ length: LOAD_MORE_COUNT }).map((_, i) => (
                  <SkeletonCard key={`s${i}`} />
                ))}
            </div>

            {hasMore && (
              <div className="mt-10 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="rounded-lg border border-[#6b2d8f] bg-white px-8 py-3 text-base font-medium text-[#6b2d8f] transition-colors hover:bg-[#6b2d8f] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b2d8f] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white disabled:hover:text-[#6b2d8f]"
                >
                  {loadingMore ? "Loading..." : "Load More Products"}
                </button>
                {moreError && (
                  <p className="text-sm text-red-600">
                    Couldn't load more products. Please try again.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
