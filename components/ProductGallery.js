"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

const SWIPE_THRESHOLD = 45;
const MAIN_SIZES = "(max-width: 768px) 90vw, 50vw";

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
      const next = ((index % safeMedia.length) + safeMedia.length) % safeMedia.length;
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
    <div className="flex w-full max-w-full flex-col-reverse items-center gap-5 overflow-x-clip md:flex-row md:items-center md:gap-5 md:overflow-visible lg:gap-7">
      {/* Thumbnail Rail: Horizontal on Mobile, Far-Left Vertical Column on Tablet/Desktop */}
      {hasMultiple && (
        <div className="relative flex w-full flex-col items-center md:w-[82px] md:shrink-0">
          {/* Desktop Up Arrow */}
          <button
            type="button"
            onClick={() => scrollThumbs(-1)}
            aria-label="Previous product image"
            className="mb-3 hidden h-9 w-9 items-center justify-center rounded-full border border-[#F0F0F0] bg-white text-[#171717] shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition hover:border-[#249E18] hover:text-[#249E18] md:flex"
          >
            <ChevronUp className="h-4 w-4" strokeWidth={2.2} />
          </button>

          {/* Subtle vertical connecting line behind desktop thumbnails */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 top-12 left-1/2 hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#F18ABC]/60 to-transparent md:block"
          />

          {/* Thumbnails List */}
          <div
            ref={thumbListRef}
            className="scrollbar-hide relative z-10 flex max-w-full items-center gap-3 overflow-x-auto px-2 py-1 md:max-h-[390px] md:flex-col md:gap-[18px] md:overflow-y-auto md:overflow-x-visible md:px-1 md:py-1"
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
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-white transition duration-200 hover:scale-105 md:h-[76px] md:w-[76px] ${isActive
                    ? "border-2 border-[#249E18] shadow-[0_6px_16px_rgba(36,158,24,0.2)] ring-4 ring-[#EAF8DD]"
                    : "border border-[#EEEEEE] shadow-sm hover:border-[#EC168C]/50"
                    }`}
                >
                  {itemIsVideo ? (
                    <video
                      src={item.url}
                      className="h-full w-full rounded-full object-cover object-center"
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
                        className="object-cover object-center"
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Desktop Down Arrow */}
          <button
            type="button"
            onClick={() => scrollThumbs(1)}
            aria-label="Next product image"
            className="mt-3 hidden h-9 w-9 items-center justify-center rounded-full border border-[#F0F0F0] bg-white text-[#171717] shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition hover:border-[#249E18] hover:text-[#249E18] md:flex"
          >
            <ChevronDown className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      )}

      {/* Large Circular Main Image Showcase */}
      <div className="relative flex w-full min-w-0 items-center justify-center py-3 md:flex-1 md:p-3 lg:p-4">

        {/* Minimal botanical leaf accent behind bottom-left of circle */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          fill="none"
          className="pointer-events-none absolute -bottom-2 left-2 z-0 hidden h-28 w-28 opacity-85 sm:block"
        >
          <defs>
            <linearGradient id="galleryLeafGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#249E18" />
              <stop offset="100%" stopColor="#A3E635" />
            </linearGradient>
          </defs>
          <path
            d="M12,108 C22,52 62,18 112,24 C86,74 52,102 12,108 Z"
            fill="url(#galleryLeafGrad)"
            fillOpacity="0.24"
          />
        </svg>

        {/* Soft, widely diffused radial studio glow */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle at 30% 35%, rgba(76, 175, 80, 0.08) 0%, transparent 58%), radial-gradient(circle at 72% 65%, rgba(236, 22, 140, 0.07) 0%, transparent 60%)",
            filter: "blur(85px)",
          }}
          className="pointer-events-none absolute -inset-16 rounded-full transition-opacity duration-500 sm:-inset-24"
        />

        {/* Outer Rotating Ring (soft pastel green, white, soft pink) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="group relative z-10 flex h-[280px] w-[280px] shrink-0 touch-pan-y select-none items-center justify-center rounded-full p-[6px] min-[375px]:h-[320px] min-[375px]:w-[320px] sm:h-[380px] sm:w-[380px] md:aspect-square md:h-auto md:w-full md:max-w-[min(100%,440px)] md:shrink xl:max-w-[min(100%,500px)]"
        >
          {/* Diffused low-opacity ambient halo around ring */}
          <div
            aria-hidden="true"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(140,235,120,0.45) 0% 30%, rgba(255,255,255,0.2) 30% 50%, rgba(249,149,203,0.4) 50% 80%, rgba(255,255,255,0.2) 80% 100%)",
              filter: "blur(45px)",
            }}
            className="pointer-events-none absolute -inset-6 animate-spin rounded-full opacity-55 transition-opacity duration-500 [animation-duration:14s]"
          />

          {/* Subtle rotating conic-gradient ring border */}
          <div
            aria-hidden="true"
            style={{
              background:
                "conic-gradient(from 0deg, #8ceb78 0% 30%, #ffffff 30% 50%, #f995cb 50% 80%, #ffffff 80% 100%)",
            }}
            className="pointer-events-none absolute inset-0 animate-spin rounded-full opacity-80 shadow-[0_10px_28px_rgba(236,22,140,0.06)] [animation-duration:14s]"
          />

          {/* Circular clipped full-bleed centered product image container */}
          <div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
            {active && (
              <div
                className={`relative flex h-full w-full items-center justify-center transition-opacity duration-300 ${fading ? "opacity-40" : "opacity-100"
                  }`}
              >
                {isVideo ? (
                  <video
                    key={active.url}
                    src={active.url}
                    className="h-full w-full object-cover object-center"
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
                    className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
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
                  className="object-cover object-center"
                />
              </div>
            )}
          </div>

          {/* Mobile left/right quick arrows */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-md transition hover:text-[#EC168C] md:hidden"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-md transition hover:text-[#EC168C] md:hidden"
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
