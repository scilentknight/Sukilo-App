"use client";

import Image from "next/image";
import { resolveAssetUrl } from "@/lib/api/api";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ProductGallery({
  images = [],
  activeImage,
  onChange,
  name,
}) {
  const index = Math.max(
    0,
    images.findIndex((i) => i.image_url === activeImage),
  );
  const src = activeImage ? resolveAssetUrl(activeImage) : null;

  const go = (dir) => {
    if (images.length < 2) return;
    const next = (index + dir + images.length) % images.length;
    onChange(images[next].image_url);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#f8f9fb] md:aspect-[6/5]">
        {src ? (
          <Image
            src={src}
            alt={name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain"
            unoptimized={src.startsWith("http")}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-ink-300">
            No image
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-600 shadow-md hover:bg-ink-50"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-600 shadow-md hover:bg-ink-50"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink-600/80 px-3 py-1 text-sm font-semibold text-white">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto p-1">
          {images.map((img, i) => {
            const thumb = resolveAssetUrl(img.image_url);
            const active = img.image_url === activeImage;
            return (
              <button
                key={img.id ?? i}
                type="button"
                onClick={() => onChange(img.image_url)}
                aria-label={`Show image ${i + 1}`}
                aria-current={active}
                className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white sm:size-[100px] ${
                  active
                    ? "border-[#7b2fc4]"
                    : "border-ink-100 hover:border-ink-300"
                }`}
              >
                <Image
                  src={thumb}
                  alt=""
                  fill
                  sizes="100px"
                  className="object-contain"
                  unoptimized={thumb.startsWith("http")}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
