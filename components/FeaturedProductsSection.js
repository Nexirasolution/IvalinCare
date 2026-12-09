"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import HomepageProductCard from "./HomepageProductCard";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

export default function FeaturedProductsSection({
  initialProducts = [],
  categories: initialCategories = [],
}) {
  const { addItem } = useCart();
  const trackRef = useRef(null);

  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // Sync wishlist with shared localStorage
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

  // Load categories dynamically from API if not passed from server
  useEffect(() => {
    if (Array.isArray(initialCategories) && initialCategories.length > 0) {
      setCategories(initialCategories);
      return;
    }
    fetch("/api/categories?activeOnly=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, [initialCategories]);

  // Fetch featured products from existing backend endpoint
  const fetchFeaturedProducts = useCallback(async (categoryId) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        activeOnly: "true",
        featured: "true",
      });
      if (categoryId && categoryId !== "all") {
        params.set("category", categoryId);
      }
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load featured products.");
      const data = await res.json();
      setProducts(Array.isArray(data?.products) ? data.products : []);
    } catch (err) {
      setError(err?.message || "Failed to load featured products.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Only fetch on mount if initialProducts wasn't provided
  useEffect(() => {
    if (!initialProducts || initialProducts.length === 0) {
      fetchFeaturedProducts("all");
    }
  }, [initialProducts, fetchFeaturedProducts]);

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    if (categoryId === "all" && initialProducts.length > 0) {
      setProducts(initialProducts);
      setError("");
      setLoading(false);
      return;
    }
    fetchFeaturedProducts(categoryId);
  };

  const updateScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    setCanScrollPrev(left > 6);
    setCanScrollNext(maxScroll - left > 6);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: "auto" });
    }
    const frame = requestAnimationFrame(updateScrollMetrics);
    return () => cancelAnimationFrame(frame);
  }, [selectedCategory, products.length, updateScrollMetrics]);

  useEffect(() => {
    window.addEventListener("resize", updateScrollMetrics);
    return () => window.removeEventListener("resize", updateScrollMetrics);
  }, [updateScrollMetrics]);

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

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="w-full bg-white px-[18px] py-8 md:px-[28px] md:py-10 lg:px-[22px] lg:py-[44px] min-[1440px]:px-[46px]"
    >
      <div className="mx-auto w-full max-w-[1760px]">
        {/* Header Row: Left Title + Right Category Filter Buttons + View All */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:mb-[40px] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="featured-products-heading"
              className="text-[24px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[28px] lg:text-[35px]"
            >
              Featured Product
            </h2>

            <Link
              href="/products"
              className="group inline-flex shrink-0 items-center gap-[8px] text-[15px] font-medium text-[#40AD63] transition-colors duration-200 hover:text-[#E91E8F] lg:hidden"
            >
              <span>View All</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end lg:gap-5">
            {/* Category Filter Buttons */}
            <div
              role="tablist"
              aria-label="Filter featured products by category"
              className="scrollbar-hide -mx-[18px] flex flex-nowrap items-center gap-[10px] overflow-x-auto px-[18px] pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 lg:justify-end lg:gap-[14px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                onClick={() => handleSelectCategory("all")}
                className={`h-[42px] shrink-0 whitespace-nowrap rounded-[12px] border border-[#40AD63] px-4 text-[14px] font-medium transition-colors duration-200 lg:h-[44px] lg:px-[18px] lg:text-[16px] ${
                  selectedCategory === "all"
                    ? "bg-[#40AD63] text-white"
                    : "bg-white text-[#40AD63] hover:bg-[#EAF8DD]"
                }`}
              >
                All Products
              </button>

              {categories.map((cat) => {
                const isActive = selectedCategory === cat._id;
                return (
                  <button
                    key={cat._id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectCategory(cat._id)}
                    className={`h-[42px] shrink-0 whitespace-nowrap rounded-[12px] border border-[#40AD63] px-4 text-[14px] font-medium transition-colors duration-200 lg:h-[44px] lg:px-[18px] lg:text-[16px] ${
                      isActive
                        ? "bg-[#40AD63] text-white"
                        : "bg-white text-[#40AD63] hover:bg-[#EAF8DD]"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <Link
              href="/products"
              className="group hidden shrink-0 items-center gap-[8px] text-[17px] font-medium text-[#40AD63] transition-colors duration-200 hover:text-[#E91E8F] lg:inline-flex"
            >
              <span>View All</span>
              <ArrowRight
                className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>

        {/* Product Area */}
        <div className="relative">
          {loading ? (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-[20px] md:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-[14px] border border-[#F1E5EC] bg-white p-4 shadow-[0_8px_25px_rgba(236,22,140,0.05)]"
                >
                  <div className="aspect-square w-full rounded-[8px] bg-[#FFF5FA]" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-[#F4F5F6]" />
                  <div className="mt-3 h-4 w-1/2 rounded bg-[#F4F5F6]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto my-6 flex max-w-md flex-col items-center rounded-[14px] border border-[#F1E5EC] bg-white px-6 py-10 text-center shadow-[0_8px_25px_rgba(236,22,140,0.06)]">
              <p className="text-[16px] font-medium text-[#171717]">{error}</p>
              <button
                type="button"
                onClick={() => fetchFeaturedProducts(selectedCategory)}
                className="mt-4 inline-flex h-[44px] items-center rounded-[12px] bg-[#40AD63] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#359454]"
              >
                Try Again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="mx-auto my-6 flex max-w-md flex-col items-center rounded-[14px] border border-[#F1E5EC] bg-white px-6 py-10 text-center shadow-[0_8px_25px_rgba(236,22,140,0.06)]">
              <p className="text-[16px] font-medium text-[#171717]">
                No featured products found in this category yet.
              </p>
              {selectedCategory !== "all" && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory("all")}
                  className="mt-4 inline-flex h-[44px] items-center rounded-[12px] bg-[#40AD63] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#359454]"
                >
                  Show All Products
                </button>
              )}
            </div>
          ) : products.length <= 4 ? (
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
            <>
              {/* Previous Arrow */}
              <button
                type="button"
                onClick={() => scrollByOneCard(-1)}
                disabled={!canScrollPrev}
                aria-label="Previous featured products"
                className={`absolute left-1 top-1/2 z-[5] hidden h-[48px] w-[48px] -translate-y-1/2 items-center justify-center rounded-full border border-[#F1E5EC] shadow-md transition-colors duration-200 md:flex lg:-left-3 ${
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

              {/* Next Arrow */}
              <button
                type="button"
                onClick={() => scrollByOneCard(1)}
                disabled={!canScrollNext}
                aria-label="Next featured products"
                className={`absolute right-1 top-1/2 z-[5] hidden h-[48px] w-[48px] -translate-y-1/2 items-center justify-center rounded-full border border-[#F1E5EC] shadow-md transition-colors duration-200 md:flex lg:-right-3 ${
                  canScrollNext
                    ? "bg-white text-[#E91E8F] hover:bg-[#E91E8F] hover:text-white"
                    : "cursor-default bg-[#F4F5F6] text-[#B5B5B5]"
                }`}
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2.2} />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
