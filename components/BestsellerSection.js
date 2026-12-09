"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import HomepageProductCard from "./HomepageProductCard";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

export default function BestsellerSection({ products = [] }) {
  const { addItem } = useCart();
  const trackRef = useRef(null);

  const [wishlist, setWishlist] = useState([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch {}
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const updateScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    setCanScrollPrev(left > 6);
    setCanScrollNext(maxScroll - left > 6);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(updateScrollMetrics);
    window.addEventListener("resize", updateScrollMetrics);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateScrollMetrics);
    };
  }, [products.length, updateScrollMetrics]);

  const scrollByOneCard = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector("article");
    const gap = parseFloat(window.getComputedStyle(el).columnGap || "20") || 20;
    const step = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : Math.max(el.clientWidth * 0.5, 320);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="bestseller-heading"
      className="w-full bg-white px-[18px] py-8 md:px-[28px] md:py-10 lg:px-[48px] lg:py-[48px]"
    >
      <div className="mx-auto w-full max-w-[1760px]">
        {/* Header Row */}
        <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8 lg:mb-[40px]">
          <h2
            id="bestseller-heading"
            className="text-[24px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[28px] lg:text-[35px]"
          >
            Bestseller Product
          </h2>

          <Link
            href="/products"
            className="group inline-flex shrink-0 items-center gap-[10px] text-[15px] font-medium text-[#43AE55] transition-colors duration-200 hover:text-[#EC168C] sm:text-[17px] lg:text-[20px]"
          >
            <span>View All products</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-5 sm:w-5"
              strokeWidth={2}
            />
          </Link>
        </div>

        {/* Product Grid / Responsive Carousel (2 mobile, 2 tablet, 4 desktop) */}
        {products.length <= 4 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-[20px] md:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <HomepageProductCard
                key={product._id}
                product={product}
                index={index}
                isWishlisted={wishlist.includes(product._id)}
                onToggleWishlist={toggleWishlist}
                onAddToCart={(p) => addItem(p, 1)}
                variant="grid"
              />
            ))}
          </div>
        ) : (
          <div className="relative">
            {/* Left Navigation Arrow */}
            <button
              type="button"
              onClick={() => scrollByOneCard(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous bestseller products"
              className={`absolute left-1 top-1/2 z-20 hidden h-[48px] w-[48px] -translate-y-1/2 items-center justify-center rounded-full border border-[#F1E5EC] shadow-md transition-colors duration-200 md:flex lg:-left-3 ${
                canScrollPrev
                  ? "bg-white text-[#E91E8F] hover:bg-[#E91E8F] hover:text-white"
                  : "cursor-default bg-[#F4F5F6] text-[#B5B5B5]"
              }`}
            >
              <ChevronLeft className="h-6 w-6" strokeWidth={2.2} />
            </button>

            {/* Horizontal Product Track */}
            <div
              ref={trackRef}
              onScroll={updateScrollMetrics}
              className="scrollbar-hide flex items-stretch snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth pb-5 pt-1 sm:gap-[20px]"
            >
              {products.map((product, index) => (
                <div
                  key={product._id}
                  className="w-[calc((100%-14px)/2)] shrink-0 snap-start sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-60px)/4)]"
                >
                  <HomepageProductCard
                    product={product}
                    index={index}
                    isWishlisted={wishlist.includes(product._id)}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={(p) => addItem(p, 1)}
                    variant="grid"
                  />
                </div>
              ))}
            </div>

            {/* Right Navigation Arrow */}
            <button
              type="button"
              onClick={() => scrollByOneCard(1)}
              disabled={!canScrollNext}
              aria-label="Next bestseller products"
              className={`absolute right-1 top-1/2 z-20 hidden h-[48px] w-[48px] -translate-y-1/2 items-center justify-center rounded-full border border-[#F1E5EC] shadow-md transition-colors duration-200 md:flex lg:-right-3 ${
                canScrollNext
                  ? "bg-white text-[#E91E8F] hover:bg-[#E91E8F] hover:text-white"
                  : "cursor-default bg-[#F4F5F6] text-[#B5B5B5]"
              }`}
            >
              <ChevronRight className="h-6 w-6" strokeWidth={2.2} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
