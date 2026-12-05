"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import AllProductsCard from "./AllProductsCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

export default function RelatedProducts({ products = [], categoryId }) {
  const { addItem } = useCart();
  const router = useRouter();
  const trackRef = useRef(null);
  const [wishlist, setWishlist] = useState([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const isCarousel = products.length > 4;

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

  const handleBuyNow = useCallback(
    (product) => {
      if (Number(product?.stock) <= 0) return;
      addItem(product, 1);
      router.push("/checkout");
    },
    [addItem, router]
  );

  const updateScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || !isCarousel) return;
    setCanScrollPrev(el.scrollLeft > 6);
    setCanScrollNext(el.scrollWidth - el.clientWidth - el.scrollLeft > 6);
  }, [isCarousel]);

  useEffect(() => {
    if (!isCarousel) return;
    const frame = requestAnimationFrame(updateScroll);
    window.addEventListener("resize", updateScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateScroll);
    };
  }, [isCarousel, products?.length, updateScroll]);

  function scrollByDir(dir) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.max(el.clientWidth * 0.85, 280),
      behavior: "smooth",
    });
  }

  if (!products || products.length === 0) return null;

  return (
    <section
      aria-labelledby="related-products-heading"
      className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-[4%] lg:py-16"
    >
      {/* Header */}
      <div className="mb-7 flex flex-col items-center text-center">
        <div>
          <h2
            id="related-products-heading"
            className="font-display text-3xl font-extrabold italic tracking-tight sm:text-4xl lg:text-[42px]"
          >
            <span className="text-[#168B20]">You May</span>{" "}
            <span className="text-[#EC168C]">Also Like</span>
          </h2>
          <p className="mt-1.5 text-sm text-[#666666] sm:text-base">
            Discover more skincare essentials
          </p>
        </div>
      </div>

      {/* Exact All Products Card Component Layout */}
      {!isCarousel ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {products.map((product, index) => (
            <AllProductsCard
              key={product._id}
              product={product}
              index={index}
              isWishlisted={wishlist.includes(product._id)}
              onToggleWishlist={toggleWishlist}
              onAddToCart={(p) => addItem(p, 1)}
              onBuyNow={handleBuyNow}
            />
          ))}
        </div>
      ) : (
        <div className="relative md:px-12">
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            disabled={!canScrollPrev}
            aria-label="Previous related products"
            className="absolute left-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCE8F1] bg-white text-[#202020] shadow-[0_8px_22px_rgba(236,22,140,0.16)] transition hover:border-[#EC168C] hover:text-[#EC168C] disabled:pointer-events-none disabled:opacity-35 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={trackRef}
            onScroll={updateScroll}
            className="scrollbar-hide flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-1 pb-4 pt-2 sm:gap-5"
          >
            {products.map((product, index) => (
              <AllProductsCard
                key={product._id}
                product={product}
                index={index}
                isWishlisted={wishlist.includes(product._id)}
                onToggleWishlist={toggleWishlist}
                onAddToCart={(p) => addItem(p, 1)}
                onBuyNow={handleBuyNow}
                className="w-[calc((100%-14px)/2)] shrink-0 snap-start sm:w-[calc((100%-20px)/2)] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)]"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollByDir(1)}
            disabled={!canScrollNext}
            aria-label="Next related products"
            className="absolute right-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCE8F1] bg-white text-[#202020] shadow-[0_8px_22px_rgba(236,22,140,0.16)] transition hover:border-[#EC168C] hover:text-[#EC168C] disabled:pointer-events-none disabled:opacity-35 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* View All Button below Related Products */}
      {categoryId && (
        <div className="mt-8 flex justify-center">
          <Link
            href={`/products?category=${categoryId}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EC168C] bg-white px-6 py-2.5 text-sm font-semibold text-[#EC168C] transition hover:bg-[#EC168C] hover:text-white"
          >
            <span>View All</span>
            <span>→</span>
          </Link>
        </div>
      )}
    </section>
  );
}
