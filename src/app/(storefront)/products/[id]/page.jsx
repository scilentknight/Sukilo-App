// "use client";

// import { useEffect, useState } from "react";
// import { useParams, notFound } from "next/navigation";
// import Image from "next/image";
// import Link from "next/link";
// import { getProduct } from "@/services/product.service";
// import { resolveAssetUrl } from "@/lib/api/api";
// import { Skeleton, Alert } from "@/components/ui";

// export default function ProductDetailPage() {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [activeImage, setActiveImage] = useState(null);

//   useEffect(() => {
//     getProduct(id)
//       .then((p) => {
//         setProduct(p);
//         const primary = p.images?.find((i) => i.is_primary) ?? p.images?.[0];
//         setActiveImage(primary?.image_url ?? null);
//       })
//       .catch((e) => {
//         if (e.status === 404) setError("not_found");
//         else setError(e.message);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="container-page py-10">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
//           <Skeleton className="aspect-square rounded-2xl" />
//           <div className="flex flex-col gap-4">
//             <Skeleton className="h-6 w-24" />
//             <Skeleton className="h-8 w-full" />
//             <Skeleton className="h-8 w-3/4" />
//             <Skeleton className="h-5 w-32 mt-2" />
//             <Skeleton className="h-4 w-full mt-4" />
//             <Skeleton className="h-4 w-5/6" />
//             <Skeleton className="h-4 w-4/6" />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (error === "not_found") {
//     return (
//       <div className="container-page py-24 text-center">
//         <div className="text-6xl mb-4">🔍</div>
//         <h1 className="text-2xl font-bold text-ink-800 mb-2">
//           Product not found
//         </h1>
//         <p className="text-ink-500 mb-6">
//           This product doesn&apos;t exist or has been removed.
//         </p>
//         <Link
//           href="/products"
//           className="px-6 py-3 bg-brand-600 text-white rounded-lg font-semibold hover:bg-brand-700 transition-colors"
//         >
//           Back to Products
//         </Link>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="container-page py-10">
//         <Alert type="error">{error}</Alert>
//       </div>
//     );
//   }

//   const price = parseFloat(product.price || 0).toFixed(2);
//   const activeImgSrc = activeImage ? resolveAssetUrl(activeImage) : null;

//   return (
//     <div className="container-page py-10">
//       {/* Breadcrumb */}
//       <nav className="text-sm text-ink-500 mb-6 flex items-center gap-2">
//         <Link href="/" className="hover:text-brand-600">
//           Home
//         </Link>
//         <span>/</span>
//         <Link href="/products" className="hover:text-brand-600">
//           Products
//         </Link>
//         <span>/</span>
//         <Link
//           href={`/products?category=${encodeURIComponent(product.category)}`}
//           className="hover:text-brand-600"
//         >
//           {product.category}
//         </Link>
//         <span>/</span>
//         <span className="text-ink-700 truncate max-w-xs">{product.name}</span>
//       </nav>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
//         {/* Image gallery */}
//         <div className="flex flex-col gap-3">
//           <div className="relative aspect-square rounded-2xl overflow-hidden bg-ink-50 border border-ink-100">
//             {activeImgSrc ? (
//               <Image
//                 src={activeImgSrc}
//                 alt={product.name}
//                 fill
//                 className="object-cover"
//                 unoptimized={activeImgSrc.startsWith("http")}
//                 priority
//               />
//             ) : (
//               <div className="w-full h-full flex items-center justify-center text-ink-300">
//                 <svg
//                   className="w-24 h-24"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={1}
//                     d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
//                   />
//                 </svg>
//               </div>
//             )}
//           </div>
//           {/* Thumbnail row */}
//           {product.images?.length > 1 && (
//             <div className="flex gap-2 overflow-x-auto no-scrollbar">
//               {product.images.map((img) => {
//                 const src = resolveAssetUrl(img.image_url);
//                 return (
//                   <button
//                     key={img.id}
//                     onClick={() => setActiveImage(img.image_url)}
//                     className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
//                       activeImage === img.image_url
//                         ? "border-brand-500"
//                         : "border-ink-100 hover:border-ink-300"
//                     }`}
//                   >
//                     <Image
//                       src={src}
//                       alt=""
//                       fill
//                       className="object-cover"
//                       unoptimized={src.startsWith("http")}
//                     />
//                   </button>
//                 );
//               })}
//             </div>
//           )}
//         </div>

//         {/* Product info */}
//         <div className="flex flex-col gap-4">
//           <div>
//             <span className="inline-block text-xs font-semibold uppercase tracking-wide text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full mb-3">
//               {product.category}
//             </span>
//             {product.brand && (
//               <p className="text-sm text-ink-500 mb-1">
//                 by{" "}
//                 <span className="font-medium text-ink-700">
//                   {product.brand}
//                 </span>
//               </p>
//             )}
//             <h1 className="text-2xl sm:text-3xl font-bold text-ink-900 leading-tight">
//               {product.name}
//             </h1>
//           </div>

//           <div className="flex items-baseline gap-2 py-2">
//             <span className="text-3xl font-black text-ink-900">
//               {product.currency} {price}
//             </span>
//           </div>

//           {product.description && (
//             <div className="bg-ink-50 rounded-xl p-4">
//               <h3 className="text-sm font-semibold text-ink-700 mb-2">
//                 About this product
//               </h3>
//               <p className="text-sm text-ink-600 leading-relaxed">
//                 {product.description}
//               </p>
//             </div>
//           )}

//           {/* Meta info */}
//           <div className="grid grid-cols-2 gap-3 text-sm">
//             {product.gtin && (
//               <div className="bg-white border border-ink-100 rounded-lg p-3">
//                 <p className="text-xs text-ink-400 mb-0.5">GTIN / Barcode</p>
//                 <p className="font-medium text-ink-700">{product.gtin}</p>
//               </div>
//             )}
//             <div className="bg-white border border-ink-100 rounded-lg p-3">
//               <p className="text-xs text-ink-400 mb-0.5">Currency</p>
//               <p className="font-medium text-ink-700">{product.currency}</p>
//             </div>
//           </div>

//           {/* Back link */}
//           <div className="mt-4 pt-4 border-t border-ink-100">
//             <Link
//               href={`/products?category=${encodeURIComponent(product.category)}`}
//               className="text-sm text-brand-600 hover:text-brand-700 font-medium"
//             >
//               ← More {product.category}
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";

// import { useEffect, useRef, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import { getProduct } from "@/services/product.service";
// import { resolveAssetUrl } from "@/lib/api/api";
// import { formatPrice } from "@/lib/format";
// import { useCart } from "@/context/CartContext";
// import { Skeleton, Alert } from "@/components/ui";

// import ProductGallery from "@/components/products/ProductGallery";
// import ProductInfo from "@/components/products/ProductInfo";
// import StickyBuyBar from "@/components/products/StickyBuyBar";
// import ProductDescription from "@/components/products/ProductDescription";
// import ProductReviews from "@/components/products/ProductReviews";
// import ProductQA from "@/components/products/ProductQA";
// import MoreFromBrand from "@/components/products/MoreFromBrand";
// import { ChevronLeft, ChevronRight } from "lucide-react";

// export default function ProductDetailPage() {
//   const { id } = useParams();
//   const router = useRouter();
//   const { addItem } = useCart();

//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [activeImage, setActiveImage] = useState(null);
//   const [qty, setQty] = useState(1);
//   const [added, setAdded] = useState(false);
//   const actionsRef = useRef(null); // the main Add to Cart / Buy Now block

//   useEffect(() => {
//     setLoading(true);
//     getProduct(id)
//       .then((p) => {
//         setProduct(p);
//         const primary = p.images?.find((i) => i.is_primary) ?? p.images?.[0];
//         setActiveImage(primary?.image_url ?? null);
//       })
//       .catch((e) => setError(e.status === 404 ? "not_found" : e.message))
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="container-page py-10">
//         <Skeleton className="mb-6 h-5 w-96 max-w-full" />
//         <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
//           <Skeleton className="aspect-[6/5] rounded-2xl" />
//           <div className="flex flex-col gap-4">
//             <Skeleton className="h-8 w-40" />
//             <Skeleton className="h-10 w-full" />
//             <Skeleton className="h-10 w-3/4" />
//             <Skeleton className="mt-2 h-10 w-44" />
//             <Skeleton className="mt-4 h-14 w-full" />
//             <Skeleton className="h-14 w-full" />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (error === "not_found") {
//     return (
//       <div className="container-page py-24 text-center">
//         <div className="mb-4 text-6xl">🔍</div>
//         <h1 className="mb-2 text-2xl font-bold text-ink-800">
//           Product not found
//         </h1>
//         <p className="mb-6 text-ink-500">
//           This product doesn&apos;t exist or has been removed.
//         </p>
//         <Link
//           href="/products"
//           className="rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
//         >
//           Back to Products
//         </Link>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="container-page py-10">
//         <Alert type="error">{error}</Alert>
//       </div>
//     );
//   }

//   const primary =
//     product.images?.find((i) => i.is_primary) ?? product.images?.[0];
//   const primarySrc = primary ? resolveAssetUrl(primary.image_url) : null;
//   const categoryHref = `/products?category=${encodeURIComponent(product.category)}`;
//   const inStock = product.stock == null ? true : product.stock > 0;

//   function addToCart() {
//     addItem({
//       id: product.id,
//       title: product.name,
//       price: parseFloat(product.price || 0),
//       image: primarySrc,
//       seller: product.seller || product.brand,
//       stock: product.stock ?? undefined,
//       href: `/products/${product.id}`,
//       qty,
//     });
//   }

//   function handleAdd() {
//     addToCart();
//     setAdded(true);
//     setTimeout(() => setAdded(false), 1800);
//   }

//   function handleBuy() {
//     addToCart();
//     router.push("/checkout");
//   }

//   // Specs table: built from the fields your API already returns.
//   // Add `specifications: [{label, value}]` to the API later and it will be appended.
//   const specs = [
//     product.brand && { label: "Brand", value: product.brand },
//     product.model && { label: "Model", value: product.model },
//     product.category && { label: "Category", value: product.category },
//     product.gtin && { label: "GTIN / Barcode", value: product.gtin },
//     ...(product.specifications ?? []),
//   ].filter(Boolean);

//   return (
//     <div className="pb-24">
//       {/* Back + breadcrumb */}
//       <div className="container-page pt-6">
//         <Link
//           href={categoryHref}
//           className="inline-flex items-center gap-1 text-ink-500 hover:text-ink-800"
//         >
//           <ChevronLeft className="size-4" /> Back to category
//         </Link>
//         <nav
//           aria-label="Breadcrumb"
//           className="mt-3 flex flex-wrap items-center gap-2 text-ink-500"
//         >
//           <Link href="/" className="hover:text-[#7b2fc4]">
//             Home
//           </Link>
//           <ChevronRight className="size-4" />
//           <Link href={categoryHref} className="hover:text-[#7b2fc4]">
//             {product.category}
//           </Link>
//           <ChevronRight className="size-4" />
//           <span className="truncate font-medium text-ink-900">
//             {product.name}
//           </span>
//         </nav>
//       </div>

//       {/* Gallery + info */}
//       <div className="container-page grid grid-cols-1 gap-10 py-8 md:grid-cols-2 lg:gap-14">
//         <ProductGallery
//           images={product.images ?? []}
//           activeImage={activeImage}
//           onChange={setActiveImage}
//           name={product.name}
//         />
//         <ProductInfo
//           product={product}
//           qty={qty}
//           setQty={setQty}
//           onAdd={handleAdd}
//           onBuy={handleBuy}
//           added={added}
//           actionsRef={actionsRef}
//           onCheckDelivery={() => {}}
//         />
//       </div>

//       <ProductDescription
//         name={product.name}
//         description={product.description}
//         features={product.features}
//         specs={specs}
//         sections={product.sections}
//         faqs={product.faqs}
//       />
//       <ProductReviews
//         summary={product.review_summary}
//         reviews={product.reviews}
//         onWrite={() => {}}
//       />
//       <ProductQA questions={product.questions} onAsk={() => {}} />
//       <MoreFromBrand brand={product.brand} products={product.more_from_brand} />

//       <StickyBuyBar
//         targetRef={actionsRef}
//         title={product.name}
//         priceText={formatPrice(product.price, product.currency)}
//         imageSrc={primarySrc}
//         onAdd={handleAdd}
//         onBuy={handleBuy}
//         added={added}
//         disabled={!inStock}
//       />
//     </div>
//   );
// }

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

  // Fires the bullet from the clicked button to the header cart,
  // and adds the item when it lands.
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
          onCheckDelivery={() => {}}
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
        onWrite={() => {}}
      />
      <ProductQA questions={product.questions} onAsk={() => {}} />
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
