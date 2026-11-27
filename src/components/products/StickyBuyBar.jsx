"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ShoppingCart, Zap } from "lucide-react";

export default function StickyBuyBar({
  targetRef,
  title,
  priceText,
  imageSrc,
  onAdd,
  onBuy,
  added,
  disabled,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [targetRef]);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.06)] transition-transform duration-300 ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="container-page flex items-center gap-4 py-3">
        <div className="relative hidden h-14 w-12 shrink-0 sm:block">
          {imageSrc && (
            <Image
              src={imageSrc}
              alt=""
              fill
              sizes="48px"
              className="object-contain"
              unoptimized={imageSrc.startsWith("http")}
            />
          )}
        </div>
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="truncate font-medium text-ink-900">{title}</p>
          <p className="font-bold text-[#ff7f2a]">{priceText}</p>
        </div>
        <div className="flex flex-1 gap-3 sm:flex-none">
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={onAdd}
            disabled={disabled}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff7f2a] px-6 font-semibold text-white hover:bg-[#f06d17] disabled:opacity-50 sm:flex-none"
          >
            <ShoppingCart className="size-5" />
            {added ? "Added ✓" : "Add to Cart"}
          </button>
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={onBuy}
            disabled={disabled}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#7b2fc4] px-6 font-semibold text-white hover:bg-[#6a25ab] disabled:opacity-50 sm:flex-none"
          >
            <Zap className="size-5" />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
