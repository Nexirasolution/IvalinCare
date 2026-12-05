"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { LeafIcon } from "./Icons";
import {
  Crown,
  Droplet,
  Waves,
  Sparkles,
  Leaf,
  Heart,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Zap,
  Star,
} from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

function LipstickIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="8" y="12" width="8" height="9" rx="1.5" />
      <path d="M9.5 12V6.5c0-.6.3-1.2.8-1.5L13 3.2c.6-.4 1.5 0 1.5.8V12" />
      <path d="M8 15.5h8" />
    </svg>
  );
}

function getCategoryIcon(name = "") {
  const lower = name.toLowerCase();
  if (/skin|face|serum|cream|moistur|lotion|cleanser|drop/.test(lower)) {
    return Droplet;
  }
  if (/makeup|lip|cosmetic|tint|blush/.test(lower)) {
    return LipstickIcon;
  }
  if (/hair|scalp|shampoo|oil|beard/.test(lower)) {
    return Waves;
  }
  if (/herb|natural|organic|ayurved/.test(lower)) {
    return Leaf;
  }
  return Sparkles;
}

function getProductRating(product) {
  const rating = Number(product?.rating ?? product?.averageRating ?? 0);
  const reviewCount = Number(product?.reviewCount ?? product?.numReviews ?? 0);
  return {
    rating: Number.isFinite(rating) ? rating : 0,
    reviewCount: Number.isFinite(reviewCount) ? reviewCount : 0,
  };
}

function getProductBadge(product) {
  if (Number(product?.stock) <= 0) {
    return { label: "Out of Stock", Icon: null, bgClass: "bg-[#171717]" };
  }
  const tags = Array.isArray(product?.tags) ? product.tags : [];
  if (tags.some((t) => /trending/i.test(String(t)))) {
    return { label: "Trending", Icon: Zap, bgClass: "bg-[#EC168C]" };
  }
  if (
    product?.isFeatured ||
    tags.some((t) => /bestseller|best\s*seller/i.test(String(t)))
  ) {
    return { label: "Bestseller", Icon: Crown, bgClass: "bg-[#EC168C]" };
  }
  const isRecentlyCreated =
    product?.createdAt &&
    Date.now() - new Date(product.createdAt).getTime() < 14 * 24 * 60 * 60 * 1000;
  if (tags.some((t) => /^new$/i.test(String(t).trim())) || isRecentlyCreated) {
    return { label: "New", Icon: Sparkles, bgClass: "bg-[#249E18]" };
  }
  return null;
}

function StarRatingRow({ product }) {
  const { rating, reviewCount } = getProductRating(product);
  const hasRatings = rating > 0 || reviewCount > 0;
  const filledCount = Math.round(rating);

  return (
    <div className="mt-1.5 flex items-center gap-1.5">
      <div
        className="flex items-center gap-0.5"
        aria-label={hasRatings ? `Rated ${rating} out of 5` : "No reviews yet"}
      >
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = hasRatings && i < filledCount;
          return (
            <Star
              key={i}
              className={`h-3 w-3 ${filled
                ? "fill-[#F4B400] text-[#F4B400]"
                : "fill-transparent text-[#D6D6D6]"
                }`}
              strokeWidth={1.8}
            />
          );
        })}
      </div>
      {hasRatings ? (
        <span className="text-xs font-medium text-[#555555] sm:text-[13px]">
          {rating > 0 ? `${rating.toFixed(1)} ` : ""}
          {reviewCount > 0 ? `(${reviewCount.toLocaleString("en-IN")})` : ""}
        </span>
      ) : (
        <span className="text-[11px] font-medium text-[#888888] sm:text-xs">
          No reviews
        </span>
      )}
    </div>
  );
}

export default function BestsellerSection({ products = [], categories = [] }) {
  const { addItem } = useCart();
  const router = useRouter();
  const trackRef = useRef(null);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [wishlist, setWishlist] = useState([]);
  const [imageFitById, setImageFitById] = useState({});
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // Load persisted wishlist IDs
  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch { }
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  }, []);

  // Derive filter categories purely from backend data
  const filterCategories = useMemo(() => {
    if (Array.isArray(categories) && categories.length > 0) {
      return categories;
    }
    const seen = new Map();
    for (const p of products) {
      const cat = p?.category;
      if (cat && typeof cat === "object" && cat._id && !seen.has(String(cat._id))) {
        seen.set(String(cat._id), cat);
      }
    }
    return Array.from(seen.values());
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter((p) => {
      const catId =
        typeof p.category === "object" && p.category !== null
          ? p.category._id
          : p.category;
      return String(catId) === String(selectedCategory);
    });
  }, [products, selectedCategory]);

  const updateScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const width = el.clientWidth;
    const maxScroll = Math.max(0, el.scrollWidth - width);
    const left = el.scrollLeft;

    setCanScrollPrev(left > 6);
    setCanScrollNext(maxScroll - left > 6);

    const perView =
      typeof window !== "undefined"
        ? window.innerWidth >= 1024
          ? 4
          : 2
        : 4;

    const pages = Math.max(1, Math.ceil(filteredProducts.length / perView));
    setTotalPages(pages);

    if (maxScroll <= 4 || pages <= 1) {
      setActivePage(0);
    } else {
      const ratio = left / maxScroll;
      setActivePage(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
    }
  }, [filteredProducts.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: "auto" });
    }
    const frame = requestAnimationFrame(updateScrollMetrics);
    return () => cancelAnimationFrame(frame);
  }, [selectedCategory, filteredProducts.length, updateScrollMetrics]);

  useEffect(() => {
    window.addEventListener("resize", updateScrollMetrics);
    return () => window.removeEventListener("resize", updateScrollMetrics);
  }, [updateScrollMetrics]);

  const scrollByDirection = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const scrollToPage = (pageIndex) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const target =
      totalPages <= 1 ? 0 : (maxScroll * pageIndex) / (totalPages - 1);
    el.scrollTo({ left: target, behavior: "smooth" });
  };

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="bestseller-heading"
      className="relative overflow-hidden bg-[#FFF9FC] py-10 sm:py-12"
    >
      {/* Ambient background glow, animated wave, and botanical leaves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-16 h-64 w-64 rounded-full bg-[#FCE8F1]/65 blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-64 w-64 rounded-full bg-[#EAF8DD]/55 blur-3xl" />

        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-wave-reverse absolute bottom-0 left-0 h-20 w-full sm:h-28"
        >
          <path
            d="M0,115 C320,55 680,150 1040,95 C1240,65 1350,55 1440,85 L1440,160 L0,160 Z"
            fill="#FCE8F1"
            fillOpacity="0.6"
          />
          <path
            d="M0,140 C380,105 720,170 1120,120 C1280,100 1370,115 1440,130 L1440,160 L0,160 Z"
            fill="#EAF8DD"
            fillOpacity="0.55"
          />
        </svg>

        <svg
          viewBox="0 0 150 130"
          fill="none"
          className="animate-leaf-sway absolute -left-3 top-6 hidden w-24 sm:block lg:w-32"
        >
          <path
            d="M0,26 C44,12 88,24 124,56 C78,76 34,68 0,26 Z"
            fill="#86EFAC"
            fillOpacity="0.55"
          />
          <path
            d="M8,32 C48,38 82,46 116,56"
            stroke="#168B20"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>

        <svg
          viewBox="0 0 150 130"
          fill="none"
          className="animate-leaf-float absolute -right-3 bottom-6 hidden w-24 sm:block lg:w-32"
        >
          <path
            d="M150,92 C106,104 62,92 26,56 C74,38 118,48 150,92 Z"
            fill="#FBCFE8"
            fillOpacity="0.65"
          />
          <path
            d="M142,86 C102,78 68,68 34,58"
            stroke="#EC168C"
            strokeOpacity="0.3"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-3 sm:gap-4">
            <span className="h-[1.5px] w-10 bg-[#EC168C]/65 sm:w-14" />
            <span className="font-display text-base font-bold italic tracking-wide text-[#EC168C] sm:text-lg">
              Ivalincare
            </span>
            <span className="h-[1.5px] w-10 bg-[#EC168C]/65 sm:w-14" />
          </div>

          <h2
            id="bestseller-heading"
            className="mt-1.5 font-display text-3xl font-bold italic leading-[1.12] tracking-tight sm:text-4xl lg:text-[46px]"
          >
            <span className="text-[#168B20]">Bestseller</span>{" "}
            <span className="text-[#EC168C]">Products</span>
          </h2>

          <p className="mt-2 max-w-2xl text-[15px] font-normal text-[#666666] sm:text-[16px]">
            Our most loved essentials, trusted by many.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 sm:mt-6">
          <div
            role="tablist"
            aria-label="Filter bestseller products by category"
            className="scrollbar-hide flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`inline-flex h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-3 text-[13px] font-semibold transition-all duration-200 sm:h-11 sm:px-6 sm:py-0 sm:text-[15px] ${selectedCategory === "all"
                ? "border-[1.5px] border-[#4CAF50] bg-[#4CAF50] text-white shadow-[0_6px_18px_rgba(76,175,80,0.22)]"
                : "border-[1.5px] border-[#E9E5DB] bg-white text-[#202020] hover:border-[#4CAF50] hover:bg-[#EAF8DD]/60 hover:text-[#168B20]"
                }`}
            >
              <Crown className="h-[15px] w-[15px] shrink-0 sm:h-4 sm:w-4" strokeWidth={2} />
              <span>All Bestsellers</span>
            </button>

            {filterCategories.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              const isActive = String(selectedCategory) === String(cat._id);
              return (
                <button
                  key={cat._id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`inline-flex h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-3 text-[13px] font-semibold transition-all duration-200 sm:h-11 sm:px-6 sm:py-0 sm:text-[15px] ${isActive
                    ? "border-[1.5px] border-[#4CAF50] bg-[#4CAF50] text-white shadow-[0_6px_18px_rgba(76,175,80,0.22)]"
                    : "border-[1.5px] border-[#E9E5DB] bg-white text-[#202020] hover:border-[#4CAF50] hover:bg-[#EAF8DD]/60 hover:text-[#168B20]"
                    }`}
                >
                  <Icon className="h-[15px] w-[15px] shrink-0 sm:h-4 sm:w-4" strokeWidth={2} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Carousel */}
        <div className="relative mt-4 sm:mt-7 md:px-14 lg:px-16">
          {filteredProducts.length === 0 ? (
            <div className="mx-auto my-8 flex max-w-md flex-col items-center rounded-3xl border border-[#F18ABC]/40 bg-white/80 px-6 py-10 text-center shadow-sm backdrop-blur-sm">
              <p className="text-base font-semibold text-[#171717]">
                No bestseller products in this category yet.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#24A817] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#1e8e13]"
              >
                <Crown className="h-4 w-4" />
                Show All Bestsellers
              </button>
            </div>
          ) : (
            <>
              {/* Previous Carousel Arrow (outside cards on tablet/desktop) */}
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                disabled={!canScrollPrev}
                aria-label="Previous bestseller products"
                className="absolute left-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCE4F0] bg-white text-[#111111] shadow-[0_8px_24px_rgba(236,22,140,0.16)] transition duration-200 hover:scale-105 hover:border-[#EC168C] hover:text-[#EC168C] disabled:pointer-events-none disabled:opacity-35 md:flex lg:h-12 lg:w-12"
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={2.2} />
              </button>

              {/* Horizontal Scrollable Track */}
              <div
                ref={trackRef}
                onScroll={updateScrollMetrics}
                className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto px-0.5 pb-4 pt-3 sm:gap-6 sm:px-1 sm:pb-5 sm:pt-5"
              >
                {filteredProducts.map((product, index) => {
                  const isGreen = index % 2 === 0;
                  const media = product.media?.[0] || product.images?.[0];
                  const imageUrl = media?.url;
                  const mediaType = media?.type || media?.mediaType || "image";
                  const outOfStock = Number(product.stock) <= 0;
                  const hasDiscount =
                    Number(product.compareAtPrice) > Number(product.price);
                  const discountPercent = hasDiscount
                    ? Math.round(
                      ((product.compareAtPrice - product.price) /
                        product.compareAtPrice) *
                      100
                    )
                    : 0;
                  const badge = getProductBadge(product);
                  const isFav = wishlist.includes(product._id);

                  return (
                    <article
                      key={product._id}
                      className={`group flex w-[calc((100%-12px)/2)] max-w-none shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[20px] border-[1.5px] transition-all duration-300 hover:-translate-y-1 sm:w-[calc((100%-24px)/2)] sm:max-w-none lg:w-[calc((100%-72px)/4)] ${isGreen
                        ? "border-[#B8E59D] bg-gradient-to-b from-[#F7FDF2] via-[#EAF8DD] to-[#DEF4CB] shadow-[0_8px_22px_rgba(36,168,23,0.10)] hover:shadow-[0_14px_30px_rgba(36,168,23,0.18)]"
                        : "border-[#F18ABC] bg-gradient-to-b from-[#FFF6FA] via-[#FCE4F0] to-[#FAD8EA] shadow-[0_8px_22px_rgba(236,22,140,0.10)] hover:shadow-[0_14px_30px_rgba(236,22,140,0.18)]"
                        }`}
                    >
                      {/* Top 60% Full-Bleed Cover Image Container */}
                      <div
                        className={`relative h-[126px] w-full overflow-hidden min-[375px]:h-[145px] sm:h-[175px] ${isGreen ? "bg-[#EAF8DD]" : "bg-[#FCE4F0]"
                          }`}
                      >
                        {badge && (
                          <span
                            className={`absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm sm:text-[11px] ${badge.bgClass}`}
                          >
                            {badge.Icon && (
                              <badge.Icon className="h-3 w-3 fill-current" />
                            )}
                            <span>{badge.label}</span>
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleWishlist(product._id)}
                          aria-label={
                            isFav
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          aria-pressed={isFav}
                          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-sm transition hover:scale-105 hover:bg-[#FCE5F0]"
                        >
                          <Heart
                            className={`h-4 w-4 ${isFav
                              ? "fill-[#EC168C] text-[#EC168C]"
                              : "text-[#171717]"
                              }`}
                            strokeWidth={2}
                          />
                        </button>

                        <Link
                          href={`/products/${product.slug}`}
                          className="relative block h-full w-full"
                        >
                          {imageUrl ? (
                            mediaType === "video" ? (
                              <video
                                src={imageUrl}
                                muted
                                autoPlay
                                loop
                                playsInline
                                preload="metadata"
                                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <Image
                                src={imageUrl}
                                alt={product.name}
                                fill
                                sizes="(max-width: 640px) 74vw, (max-width: 1024px) 45vw, 24vw"
                                priority={index < 4}
                                className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              />
                            )
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <LeafIcon className="h-12 w-12 text-[#249E18]/30" />
                            </div>
                          )}
                        </Link>
                      </div>

                      {/* Compact Bottom Content & Actions */}
                      <div className="flex flex-1 flex-col justify-between px-2 pb-2.5 pt-2 sm:px-3.5 sm:pb-3.5 sm:pt-2.5">
                        <div>
                          <Link href={`/products/${product.slug}`}>
                            <h3 className="line-clamp-1 text-[13px] font-semibold leading-snug text-[#202020] transition-colors hover:text-[#EC168C] sm:text-[17px]">
                              {product.name}
                            </h3>
                          </Link>

                          <StarRatingRow product={product} />

                          {/* Price Row */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:gap-1.5">
                            <span className="text-[16px] font-semibold leading-none tabular-nums text-[#168B20] sm:text-[20px]">
                              ₹{product.price}
                            </span>
                            {hasDiscount && (
                              <span className="text-[11px] font-medium tabular-nums text-[#666666] line-through sm:text-[13px]">
                                ₹{product.compareAtPrice}
                              </span>
                            )}
                            {hasDiscount && discountPercent > 0 && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2 sm:text-[12px] ${isGreen
                                  ? "bg-[#FCE8F1] text-[#EC168C]"
                                  : "bg-white/95 text-[#EC168C]"
                                  }`}
                              >
                                {discountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Two Equal-Width Action Buttons */}
                        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => addItem(product, 1)}
                            disabled={outOfStock}
                            aria-label={`Add ${product.name} to cart`}
                            className="inline-flex h-8 items-center justify-center gap-1 rounded-full border-[1.5px] border-[#168B20] bg-white px-2 text-[12px] font-semibold text-[#168B20] transition hover:bg-[#EAF8DD] disabled:cursor-not-allowed disabled:border-[#CCCCCC] disabled:text-[#999999] sm:h-9 sm:text-[13px]"
                          >
                            <ShoppingCart
                              className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5"
                              strokeWidth={2}
                            />
                            <span className="hidden truncate sm:inline">Add to Cart</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              addItem(product, 1);
                              router.push("/checkout");
                            }}
                            disabled={outOfStock}
                            aria-label={`Buy ${product.name} now`}
                            className="inline-flex h-8 items-center justify-center gap-1 rounded-full bg-[#4CAF50] px-2 text-[12px] font-semibold text-white transition hover:bg-[#168B20] disabled:cursor-not-allowed disabled:bg-[#CCCCCC] sm:h-9 sm:text-[13px]"
                          >
                            <Zap className="h-4 w-4 shrink-0 fill-current sm:h-3.5 sm:w-3.5" />
                            <span className="hidden truncate sm:inline">Buy Now</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Next Carousel Arrow (outside cards on tablet/desktop) */}
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                disabled={!canScrollNext}
                aria-label="Next bestseller products"
                className="absolute right-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCE4F0] bg-white text-[#111111] shadow-[0_8px_24px_rgba(236,22,140,0.16)] transition duration-200 hover:scale-105 hover:border-[#EC168C] hover:text-[#EC168C] disabled:pointer-events-none disabled:opacity-35 md:flex lg:h-12 lg:w-12"
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2.2} />
              </button>

              {/* Centered Pagination Dots */}
              {totalPages > 1 && (
                <div
                  role="tablist"
                  aria-label="Carousel pages"
                  className="mt-1 flex items-center justify-center gap-2.5"
                >
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const isDotActive = idx === activePage;
                    return (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={isDotActive}
                        aria-label={`Go to slide ${idx + 1}`}
                        onClick={() => scrollToPage(idx)}
                        className={`h-3 w-3 rounded-full transition-all duration-200 ${isDotActive
                          ? "scale-110 bg-[#24A817]"
                          : "bg-[#D5D5D5] hover:bg-[#EC168C]/50"
                          }`}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
