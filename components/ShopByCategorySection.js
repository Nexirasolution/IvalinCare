"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ShopByCategorySection({ categories = [] }) {
  const trackRef = useRef(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const isCarousel = categories.length > 6;

  const updateScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el || !isCarousel) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;

    setCanScrollPrev(left > 6);
    setCanScrollNext(maxScroll - left > 6);

    const perView =
      typeof window !== "undefined"
        ? window.innerWidth >= 1024
          ? 6
          : window.innerWidth >= 768
          ? 4
          : window.innerWidth >= 640
          ? 3
          : 2.2
        : 6;

    const pages = Math.max(1, Math.ceil(categories.length / perView));
    setTotalPages(pages);

    if (maxScroll <= 4 || pages <= 1) {
      setActivePage(0);
    } else {
      setActivePage(Math.min(pages - 1, Math.round((left / maxScroll) * (pages - 1))));
    }
  }, [categories.length, isCarousel]);

  useEffect(() => {
    if (!isCarousel) return;
    const frame = requestAnimationFrame(updateScrollMetrics);
    window.addEventListener("resize", updateScrollMetrics);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateScrollMetrics);
    };
  }, [isCarousel, updateScrollMetrics]);

  function scrollByDir(dir) {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.85, 260);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  function scrollToPage(pageIdx) {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const target = totalPages <= 1 ? 0 : (maxScroll * pageIdx) / (totalPages - 1);
    el.scrollTo({ left: target, behavior: "smooth" });
  }

  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="relative w-full overflow-hidden bg-[#FFF9FC] px-[5%] py-10 sm:py-12"
    >
      {/* Minimal Background Gradient & Single Subtle Bottom Wave + Botanical Corner Leaves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-20 h-64 w-64 rounded-full bg-[#FCE8F1]/60 blur-3xl" />
        <div className="absolute -right-24 top-1/4 h-64 w-64 rounded-full bg-[#FCE8F1]/55 blur-3xl" />

        {/* Single soft subtle pastel pink bottom wave */}
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute bottom-0 left-0 h-20 w-full sm:h-28"
        >
          <path
            d="M0,115 C320,55 680,150 1040,95 C1240,65 1350,55 1440,85 L1440,160 L0,160 Z"
            fill="#FCE8F1"
            fillOpacity="0.6"
          />
        </svg>

        {/* Top-left realistic green botanical leaves */}
        <svg
          viewBox="0 0 180 150"
          fill="none"
          className="animate-leaf-sway absolute -left-4 top-2 w-24 sm:w-36 lg:w-44"
        >
          <defs>
            <linearGradient id="catLeafTopA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2E9E1B" />
              <stop offset="55%" stopColor="#65D632" />
              <stop offset="100%" stopColor="#B8F25A" />
            </linearGradient>
            <linearGradient id="catLeafTopB" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4CC928" />
              <stop offset="100%" stopColor="#C7F774" />
            </linearGradient>
          </defs>
          <path
            d="M-5,32 C38,10 88,12 126,28 C92,58 46,66 -5,52 Z"
            fill="url(#catLeafTopA)"
            opacity="0.94"
          />
          <path
            d="M4,38 C46,32 82,28 118,28"
            stroke="#ECFCCB"
            strokeWidth="1.6"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
          <path
            d="M-5,62 C44,54 96,68 136,104 C88,112 36,100 -5,76 Z"
            fill="url(#catLeafTopB)"
            opacity="0.9"
          />
          <path
            d="M4,68 C48,74 90,86 128,100"
            stroke="#ECFCCB"
            strokeWidth="1.5"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
        </svg>

        {/* Bottom-right realistic green botanical leaves */}
        <svg
          viewBox="0 0 180 150"
          fill="none"
          className="animate-leaf-float absolute -right-4 bottom-2 w-24 sm:w-36 lg:w-44"
        >
          <defs>
            <linearGradient id="catLeafBotA" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#168B20" />
              <stop offset="60%" stopColor="#68D836" />
              <stop offset="100%" stopColor="#BEF264" />
            </linearGradient>
            <linearGradient id="catLeafBotB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#36B828" />
              <stop offset="100%" stopColor="#A3E635" />
            </linearGradient>
          </defs>
          <path
            d="M185,54 C140,34 92,38 56,64 C94,86 142,88 185,70 Z"
            fill="url(#catLeafBotA)"
            opacity="0.92"
          />
          <path
            d="M176,62 C136,56 98,58 64,64"
            stroke="#ECFCCB"
            strokeWidth="1.6"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
          <path
            d="M185,88 C142,76 98,92 66,134 C112,136 154,122 185,102 Z"
            fill="url(#catLeafBotB)"
            opacity="0.9"
          />
          <path
            d="M176,94 C138,100 104,114 74,130"
            stroke="#ECFCCB"
            strokeWidth="1.5"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Section Content */}
      <div className="relative z-10 mx-auto max-w-[1400px]">
        {/* Centered Header */}
        <div className="mb-8 flex flex-col items-center text-center sm:mb-9">
          {/* Eyebrow with flanking thin pink lines */}
          <div className="flex w-full max-w-2xl items-center justify-center gap-3 sm:gap-5">
            <span className="h-[1.5px] flex-1 bg-[#F5A5CC]" />
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#F5A5CC] bg-[#FCE8F1]/80 px-4 py-1 text-[11px] font-semibold uppercase tracking-[3px] text-[#EC168C] sm:text-[12px]">
              <span aria-hidden="true">✧</span>
              <span>CURATED COLLECTIONS</span>
            </span>
            <span className="h-[1.5px] flex-1 bg-[#F5A5CC]" />
          </div>

          {/* Title + Small Botanical Leaf Accent */}
          <div className="mt-3.5 flex items-center justify-center gap-2">
            <h2
              id="shop-by-category-heading"
              className="font-display text-3xl font-bold italic leading-[1.12] tracking-tight sm:text-4xl lg:text-[46px]"
            >
              <span className="text-[#168B20]">Shop by</span>{" "}
              <span className="text-[#EC168C]">Category</span>
            </h2>

            <svg
              aria-hidden="true"
              viewBox="0 0 42 36"
              fill="none"
              className="-mt-6 h-7 w-8 shrink-0 sm:-mt-8 sm:h-8 sm:w-9"
            >
              <defs>
                <linearGradient id="catTitleLeaf" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#168B20" />
                  <stop offset="100%" stopColor="#A3E635" />
                </linearGradient>
              </defs>
              <path
                d="M4,30 C8,12 22,4 38,6 C30,22 18,28 4,30 Z"
                fill="url(#catTitleLeaf)"
              />
              <path
                d="M6,29 C16,20 26,13 35,8"
                stroke="#ECFCCB"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
            </svg>
          </div>

          {/* Subtitle */}
          <p className="mt-2 max-w-xl text-sm text-[#666666] sm:text-[16px]">
            Every category, thoughtfully sourced and rooted in tradition.
          </p>
        </div>

        {/* Dynamic Categories: Centered 1-6 row on desktop, Carousel/Scroll when > 6 */}
        {categories.length === 0 ? (
          <p className="text-center text-sm text-[#777777]">
            Categories will appear here once added from the admin panel.
          </p>
        ) : !isCarousel ? (
          <div className="scrollbar-hide grid auto-cols-[calc((100%-16px)/2)] grid-flow-col grid-rows-2 justify-items-center gap-x-4 gap-y-6 overflow-x-auto scroll-smooth pb-2 pt-1 snap-x snap-mandatory sm:grid-flow-row sm:grid-rows-none sm:auto-cols-auto sm:grid-cols-3 sm:gap-x-8 sm:gap-y-8 sm:overflow-visible sm:p-0 lg:flex lg:flex-nowrap lg:items-start lg:justify-center lg:gap-6 xl:gap-8">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/products?category=${cat._id}`}
                className="group flex w-full snap-start flex-col items-center text-center"
              >
                <div className="h-[124px] w-[124px] min-[375px]:h-[140px] min-[375px]:w-[140px] rounded-full border-2 border-[#F5A5CC] bg-white p-[3px] shadow-[0_12px_28px_rgba(236,22,128,0.14)] transition duration-[400ms] ease-out group-hover:shadow-[0_16px_34px_rgba(236,22,128,0.22)] sm:h-[175px] sm:w-[175px] lg:h-[150px] lg:w-[150px] xl:h-[180px] xl:w-[180px] 2xl:h-[195px] 2xl:w-[195px]">
                  <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white bg-white">
                    <Image
                      src={cat.image?.url || "/images/logo.png"}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 140px, (max-width: 1024px) 175px, 195px"
                      className="object-cover object-center transition-transform duration-[400ms] ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                </div>

                <h3 className="mt-3 max-w-[170px] text-center text-[14px] font-semibold text-[#202020] transition-colors duration-[400ms] group-hover:text-[#168B20] min-[375px]:text-[15px] sm:mt-3.5 sm:text-[17px]">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        ) : (
          <div className="relative md:px-12">
            <button
              type="button"
              onClick={() => scrollByDir(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous categories"
              className="absolute left-0 top-[85px] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5A5CC]/60 bg-white text-[#171717] shadow-[0_8px_22px_rgba(236,22,128,0.16)] transition hover:border-[#EC1680] hover:text-[#EC1680] disabled:pointer-events-none disabled:opacity-35 md:flex xl:top-[95px]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              ref={trackRef}
              onScroll={updateScrollMetrics}
              className="scrollbar-hide grid auto-cols-[calc((100%-16px)/2)] grid-flow-col grid-rows-2 gap-x-4 gap-y-6 overflow-x-auto scroll-smooth pb-2 pt-2 snap-x snap-mandatory sm:flex sm:flex-nowrap sm:gap-6 sm:px-1 sm:pb-4"
            >
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/products?category=${cat._id}`}
                  className="group flex w-full shrink-0 snap-start flex-col items-center text-center sm:w-[calc((100%-48px)/3)] sm:max-w-none md:w-[calc((100%-72px)/4)] lg:w-[calc((100%-120px)/6)]"
                >
                  <div className="mx-auto h-[124px] w-[124px] min-[375px]:h-[140px] min-[375px]:w-[140px] rounded-full border-2 border-[#F5A5CC] bg-white p-[3px] shadow-[0_12px_28px_rgba(236,22,128,0.14)] transition duration-[400ms] ease-out group-hover:shadow-[0_16px_34px_rgba(236,22,128,0.22)] sm:h-[165px] sm:w-[165px] lg:h-[150px] lg:w-[150px] xl:h-[175px] xl:w-[175px] 2xl:h-[190px] 2xl:w-[190px]">
                    <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white bg-white">
                      <Image
                        src={cat.image?.url || "/images/logo.png"}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 140px, (max-width: 1024px) 165px, 190px"
                        className="object-cover object-center transition-transform duration-[400ms] ease-out group-hover:scale-[1.06]"
                      />
                    </div>
                  </div>

                  <h3 className="mt-3 max-w-[170px] text-center text-[14px] font-semibold text-[#171717] transition-colors duration-[400ms] group-hover:text-[#168B20] min-[375px]:text-[15px] sm:mt-4 sm:text-lg lg:text-[20px]">
                    {cat.name}
                  </h3>
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollByDir(1)}
              disabled={!canScrollNext}
              aria-label="Next categories"
              className="absolute right-0 top-[85px] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5A5CC]/60 bg-white text-[#171717] shadow-[0_8px_22px_rgba(236,22,128,0.16)] transition hover:border-[#EC1680] hover:text-[#EC1680] disabled:pointer-events-none disabled:opacity-35 md:flex xl:top-[95px]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {totalPages > 1 && (
              <div
                role="tablist"
                aria-label="Category carousel pages"
                className="mt-3 flex items-center justify-center gap-2"
              >
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const active = idx === activePage;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Category slide ${idx + 1}`}
                      onClick={() => scrollToPage(idx)}
                      className={`h-2.5 rounded-full transition-all duration-200 ${
                        active
                          ? "w-5 bg-[#168B20]"
                          : "w-2.5 bg-[#D5D5D5] hover:bg-[#EC1680]/50"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
