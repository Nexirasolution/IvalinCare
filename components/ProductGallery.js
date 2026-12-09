"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

const SWIPE_THRESHOLD = 45;
const MAIN_SIZES = "(max-width: 768px) 94vw, 560px";

export default function ProductGallery({ media = [], productName }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const touchStartX = useRef(null);
  const thumbListRef = useRef(null);
  const thumbRefs = useRef([]);
  const hasInteractedRef = useRef(false);

  const safeMedia = (Array.isArray(media) ? media : []).filter(
    (item) => item && item.url
  );
  const active = safeMedia[activeIndex] || safeMedia[0] || null;
  const isVideo = (active?.type || active?.mediaType) === "video";
  const hasMultiple = safeMedia.length > 1;

  const nextItem = hasMultiple
    ? safeMedia[(activeIndex + 1) % safeMedia.length]
    : null;
  const nextIsVideo = (nextItem?.type || nextItem?.mediaType) === "video";

  const goTo = useCallback(
    (index) => {
      if (safeMedia.length === 0) return;
      const next =
        ((index % safeMedia.length) + safeMedia.length) % safeMedia.length;
      if (next === activeIndex) return;
      hasInteractedRef.current = true;
      setFading(true);
      setActiveIndex(next);
    },
    [safeMedia.length, activeIndex]
  );

  useEffect(() => {
    if (!fading) return;
    const t = setTimeout(() => setFading(false), 180);
    return () => clearTimeout(t);
  }, [fading]);

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const container = thumbListRef.current;
    const el = thumbRefs.current[activeIndex];
    if (!container || !el) return;

    if (container.scrollWidth > container.clientWidth + 4) {
      const targetLeft =
        el.offsetLeft - container.clientWidth / 2 + el.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
    if (container.scrollHeight > container.clientHeight + 4) {
      const targetTop =
        el.offsetTop - container.clientHeight / 2 + el.clientHeight / 2;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    }
  }, [activeIndex]);

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (deltaX > SWIPE_THRESHOLD) goPrev();
    else if (deltaX < -SWIPE_THRESHOLD) goNext();
    touchStartX.current = null;
  }

  function scrollThumbs(direction) {
    const el = thumbListRef.current;
    if (el && el.scrollHeight > el.clientHeight + 8) {
      el.scrollBy({ top: direction * 96, behavior: "smooth" });
    }
    if (direction < 0) goPrev();
    else goNext();
  }

  return (
    <div className="flex w-full max-w-full flex-col-reverse items-center gap-4 md:flex-row md:items-start md:gap-4 lg:gap-5">
      {/* Square Thumbnails: Horizontal Centered Row on Mobile, Vertical Column on Left for Desktop */}
      {hasMultiple && (
        <div className="relative flex w-full flex-col items-center md:w-[76px] md:shrink-0">
          <button
            type="button"
            onClick={() => scrollThumbs(-1)}
            aria-label="Previous product image"
            className="mb-2.5 hidden h-8 w-8 items-center justify-center rounded-[8px] border border-[#F2E9EE] bg-white text-[#171717] transition hover:border-[#EC168C] hover:text-[#EC168C] md:flex"
          >
            <ChevronUp className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <div
            ref={thumbListRef}
            className="scrollbar-hide flex max-w-full items-center justify-center gap-[12px] overflow-x-auto px-1 py-1 md:max-h-[420px] md:flex-col md:justify-start md:overflow-y-auto md:overflow-x-visible"
          >
            {safeMedia.map((item, index) => {
              const itemIsVideo = (item.type || item.mediaType) === "video";
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.publicId || index}
                  ref={(el) => {
                    thumbRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-pressed={isActive}
                  className={`relative h-[64px] w-[64px] shrink-0 overflow-hidden rounded-[8px] bg-white p-1 transition duration-200 md:h-[76px] md:w-[76px] ${
                    isActive
                      ? "border-2 border-[#43AE55] shadow-sm"
                      : "border border-[#F2E9EE] hover:border-[#EC168C]/60"
                  }`}
                >
                  {itemIsVideo ? (
                    <video
                      src={item.url}
                      className="h-full w-full rounded-[6px] object-contain object-center"
                      muted
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <div className="relative h-full w-full">
                      <Image
                        src={item.url}
                        alt={`${productName} thumbnail ${index + 1}`}
                        fill
                        sizes="76px"
                        className="object-contain object-center"
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollThumbs(1)}
            aria-label="Next product image"
            className="mt-2.5 hidden h-8 w-8 items-center justify-center rounded-[8px] border border-[#F2E9EE] bg-white text-[#171717] transition hover:border-[#EC168C] hover:text-[#EC168C] md:flex"
          >
            <ChevronDown className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      )}

      {/* Square 1:1 Rectangular Main Product Image */}
      <div className="w-full min-w-0 flex-1">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="group relative mx-auto aspect-square w-full max-w-[560px] touch-pan-y select-none overflow-hidden rounded-[12px] border border-[#F2E9EE] bg-white p-[16px] shadow-[0_8px_25px_rgba(236,22,140,0.05)]"
        >
          {active && (
            <div
              className={`relative flex h-full w-full items-center justify-center transition-opacity duration-300 ${
                fading ? "opacity-40" : "opacity-100"
              }`}
            >
              {isVideo ? (
                <video
                  key={active.url}
                  src={active.url}
                  className="h-full w-full rounded-[8px] object-contain object-center"
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <Image
                  key={active.url}
                  src={active.url}
                  alt={productName}
                  fill
                  sizes={MAIN_SIZES}
                  priority={activeIndex === 0}
                  className="object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              )}
            </div>
          )}

          {/* Preload next image invisibly */}
          {nextItem && !nextIsVideo && (
            <div
              className="pointer-events-none absolute inset-0 opacity-0"
              aria-hidden="true"
            >
              <Image
                src={nextItem.url}
                alt=""
                fill
                sizes={MAIN_SIZES}
                loading="eager"
                className="object-contain object-center"
              />
            </div>
          )}

          {/* Mobile left/right quick arrows */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#171923] shadow-sm transition hover:border-[#4CAF50] hover:text-[#4CAF50] md:hidden"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#171923] shadow-sm transition hover:border-[#4CAF50] hover:text-[#4CAF50] md:hidden"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
