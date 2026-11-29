"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getProduct } from "@/services/product.service";
import { resolveAssetUrl } from "@/lib/api/api";
import { formatPrice } from "@/lib/format";
import { flyToCart } from "@/lib/flyToCart";
import { useCart } from "@/context/CartContext";
import { Skeleton, Alert } from "@/components/ui";

import ProductGallery from "@/components/products/ProductGallery";
import ProductInfo from "@/components/products/ProductInfo";
import StickyBuyBar from "@/components/products/StickyBuyBar";
import ProductDescription from "@/components/products/ProductDescription";
import ProductReviews from "@/components/products/ProductReviews";
import ProductQA from "@/components/products/ProductQA";
import MoreFromBrand from "@/components/products/MoreFromBrand";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const actionsRef = useRef(null); // the main Add to Cart / Buy Now block

  useEffect(() => {
    setLoading(true);
    getProduct(id)
      .then((p) => {
        setProduct(p);
        const primary = p.images?.find((i) => i.is_primary) ?? p.images?.[0];
        setActiveImage(primary?.image_url ?? null);
      })
      .catch((e) => setError(e.status === 404 ? "not_found" : e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-10">
        <Skeleton className="mb-6 h-5 w-96 max-w-full" />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <Skeleton className="aspect-[6/5] rounded-2xl" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="mt-2 h-10 w-44" />
            <Skeleton className="mt-4 h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error === "not_found") {
    return (
      <div className="container-page py-24 text-center">
        <div className="mb-4 text-6xl">🔍</div>
        <h1 className="mb-2 text-2xl font-bold text-ink-800">
          Product not found
        </h1>
        <p className="mb-6 text-ink-500">
          This product doesn&apos;t exist or has been removed.
        </p>
        <Link
          href="/products"
          className="rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-10">
        <Alert type="error">{error}</Alert>
      </div>
    );
  }

  const primary =
    product.images?.find((i) => i.is_primary) ?? product.images?.[0];
  const primarySrc = primary ? resolveAssetUrl(primary.image_url) : null;
  const categoryHref = `/products?category=${encodeURIComponent(product.category)}`;
  const inStock = product.stock == null ? true : product.stock > 0;

  function addToCart() {
    addItem({
      id: product.id,
      title: product.name,
      price: parseFloat(product.price || 0),
      image: primarySrc,
      seller: product.seller || product.brand,
      stock: product.stock ?? undefined,
      href: `/products/${product.id}`,
      qty,
    });
  }

  
  function handleAdd(e) {
    flyToCart(e?.currentTarget, () => {
      addToCart();
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    });
  }

  function handleBuy() {
    addToCart();
    router.push("/checkout");
  }

  // Specs table: built from the fields your API already returns.
  // Add `specifications: [{label, value}]` to the API later and it will be appended.
  const specs = [
    product.brand && { label: "Brand", value: product.brand },
    product.model && { label: "Model", value: product.model },
    product.category && { label: "Category", value: product.category },
    product.gtin && { label: "GTIN / Barcode", value: product.gtin },
    ...(product.specifications ?? []),
  ].filter(Boolean);

  return (
    <div className="pb-24">
      {/* Back + breadcrumb */}
      <div className="container-page pt-6">
        <Link
          href={categoryHref}
          className="inline-flex items-center gap-1 text-ink-500 hover:text-ink-800"
        >
          <ChevronLeft className="size-4" /> Back to category
        </Link>
        <nav
          aria-label="Breadcrumb"
          className="mt-3 flex flex-wrap items-center gap-2 text-ink-500"
        >
          <Link href="/" className="hover:text-[#7b2fc4]">
            Home
          </Link>
          <ChevronRight className="size-4" />
          <Link href={categoryHref} className="hover:text-[#7b2fc4]">
            {product.category}
          </Link>
          <ChevronRight className="size-4" />
          <span className="truncate font-medium text-ink-900">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Gallery + info */}
      <div className="container-page grid grid-cols-1 gap-10 py-8 md:grid-cols-2 lg:gap-14">
        <ProductGallery
          images={product.images ?? []}
          activeImage={activeImage}
          onChange={setActiveImage}
          name={product.name}
        />
        <ProductInfo
          product={product}
          qty={qty}
          setQty={setQty}
          onAdd={handleAdd}
          onBuy={handleBuy}
          added={added}
          actionsRef={actionsRef}
          onCheckDelivery={() => { }}
        />
      </div>

      <ProductDescription
        name={product.name}
        description={product.description}
        features={product.features}
        specs={specs}
        sections={product.sections}
        faqs={product.faqs}
      />
      <ProductReviews
        summary={product.review_summary}
        reviews={product.reviews}
        onWrite={() => { }}
      />
      <ProductQA questions={product.questions} onAsk={() => { }} />
      <MoreFromBrand brand={product.brand} products={product.more_from_brand} />

      <StickyBuyBar
        targetRef={actionsRef}
        title={product.name}
        priceText={formatPrice(product.price, product.currency)}
        imageSrc={primarySrc}
        onAdd={handleAdd}
        onBuy={handleBuy}
        added={added}
        disabled={!inStock}
      />
    </div>
  );
}
