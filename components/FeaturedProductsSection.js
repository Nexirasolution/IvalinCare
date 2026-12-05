"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { LeafIcon } from "./Icons";
import {
  Grid2X2,
  Droplet,
  ShoppingBag,
  Waves,
  Leaf,
  Sparkles,
  Crown,
  Zap,
  Heart,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

// Smoothly rounded pointy-top hexagon path in 300x340 viewBox
const HEX_PATH =
  "M 21.8,78.9 L 136.2,12.1 Q 150,4 163.8,12.1 L 278.2,78.9 Q 292,87 292,103 L 292,237 Q 292,253 278.2,261.1 L 163.8,327.9 Q 150,336 136.2,327.9 L 21.8,261.1 Q 8,253 8,237 L 8,103 Q 8,87 21.8,78.9 Z";

function getCategoryIcon(name = "") {
  const lower = name.toLowerCase();
  if (/skin|face|serum|cream|moistur|lotion|cleanser|drop/.test(lower)) {
    return Droplet;
  }
  if (/makeup|lip|cosmetic|tint|blush|bag/.test(lower)) {
    return ShoppingBag;
  }
  if (/hair|scalp|shampoo|oil|beard/.test(lower)) {
    return Waves;
  }
  if (/herb|natural|organic|ayurved/.test(lower)) {
    return Leaf;
  }
  return Sparkles;
}

function getProductBadge(product) {
  if (product.stock <= 0) {
    return { label: "Out of Stock", Icon: null, outOfStock: true };
  }
  const tags = Array.isArray(product.tags) ? product.tags : [];
  if (tags.some((t) => /trending/i.test(String(t)))) {
    return { label: "Trending", Icon: Zap, outOfStock: false };
  }
  if (
    product.isFeatured ||
    tags.some((t) => /bestseller|best\s*seller/i.test(String(t)))
  ) {
    return { label: "Bestseller", Icon: Crown, outOfStock: false };
  }
  return null;
}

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
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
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

  const filterCategories = useMemo(() => {
    if (Array.isArray(categories) && categories.length > 0) {
      return categories;
    }
    const seen = new Map();
    for (const p of initialProducts) {
      const cat = p?.category;
      if (cat && typeof cat === "object" && cat._id && !seen.has(String(cat._id))) {
        seen.set(String(cat._id), cat);
      }
    }
    return Array.from(seen.values());
  }, [categories, initialProducts]);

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

    const pages = Math.max(1, Math.ceil(products.length / perView));
    setTotalPages(pages);

    if (maxScroll <= 4 || pages <= 1) {
      setActivePage(0);
    } else {
      const ratio = left / maxScroll;
      setActivePage(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
    }
  }, [products.length]);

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

  if (!loading && !error && products.length === 0 && selectedCategory === "all") {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="relative overflow-hidden bg-white py-10 sm:py-12"
    >
      {/* Distinct Animated Light Pink, Light Green & White Waves + Swaying Botanical Leaves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-16 h-72 w-72 rounded-full bg-[#FCE8F1]/45 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#EAF8DD]/45 blur-3xl" />

        {/* Top-right sweeping light green wave */}
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute left-0 top-0 h-28 w-full sm:h-40"
        >
          <path
            d="M480,0 L1440,0 L1440,145 C1180,65 960,155 690,70 C590,38 530,18 480,0 Z"
            fill="#EAF8DD"
            fillOpacity="0.65"
          />
          <path
            d="M780,0 L1440,0 L1440,95 C1240,40 1040,115 780,0 Z"
            fill="#FFFFFF"
            fillOpacity="0.65"
          />
        </svg>

        {/* Bottom layered light pink + white curved wave */}
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="animate-wave-reverse absolute bottom-0 left-0 h-28 w-full sm:h-36"
        >
          <path
            d="M0,120 C310,45 620,175 960,110 C1180,68 1330,85 1440,125 L1440,200 L0,200 Z"
            fill="#FCE8F1"
            fillOpacity="0.68"
          />
          <path
            d="M0,165 C360,125 700,195 1060,150 C1230,128 1350,150 1440,168 L1440,200 L0,200 Z"
            fill="#FFFFFF"
            fillOpacity="0.72"
          />
        </svg>

        {/* Two minimal outlined hexagons in pink and green */}
        <svg
          viewBox="0 0 220 200"
          fill="none"
          className="animate-leaf-float absolute left-3 top-3 hidden w-32 sm:block lg:left-8 lg:top-5 lg:w-40"
        >
          <polygon
            points="72,10 124,40 124,100 72,130 20,100 20,40"
            stroke="#EC168C"
            strokeOpacity="0.28"
            strokeWidth="1.4"
          />
          <polygon
            points="126,64 168,88 168,136 126,160 84,136 84,88"
            stroke="#4CAF50"
            strokeOpacity="0.28"
            strokeWidth="1.4"
          />
        </svg>

        {/* Top-right & bottom-left swaying botanical leaf accents */}
        <svg
          viewBox="0 0 150 130"
          fill="none"
          className="animate-leaf-sway absolute right-2 top-3 w-20 sm:w-28 lg:right-8 lg:w-32"
        >
          <path
            d="M142,18 C96,12 56,36 32,78 C82,84 122,60 142,18 Z"
            fill="#86EFAC"
            fillOpacity="0.52"
          />
          <path
            d="M135,24 C100,44 68,62 38,76"
            stroke="#168B20"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        <svg
          viewBox="0 0 150 130"
          fill="none"
          className="animate-leaf-float absolute bottom-2 left-2 hidden w-24 sm:block lg:left-8 lg:w-32"
        >
          <path
            d="M8,108 C22,58 62,32 114,34 C96,82 56,108 8,108 Z"
            fill="#BBF7D0"
            fillOpacity="0.58"
          />
          <path
            d="M14,104 C48,78 78,56 108,38"
            stroke="#168B20"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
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
            id="featured-products-heading"
            className="mt-1.5 font-display text-3xl font-bold italic leading-[1.12] tracking-tight sm:text-4xl lg:text-[46px]"
          >
            <span className="text-[#168B20]">Featured</span>{" "}
            <span className="text-[#EC168C]">Products</span>
          </h2>

          <p className="mt-2 max-w-2xl text-[15px] font-normal text-[#666666] sm:text-[16px]">
            Top picks that customers love the most.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 sm:mt-6">
          <div
            role="tablist"
            aria-label="Filter featured products by category"
            className="scrollbar-hide flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => handleSelectCategory("all")}
              className={`inline-flex h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-3 text-[13px] font-semibold transition-all duration-300 ease-out sm:h-11 sm:px-6 sm:py-0 sm:text-[15px] ${
                selectedCategory === "all"
                  ? "border-[1.5px] border-[#4CAF50] bg-[#4CAF50] text-white shadow-[0_6px_18px_rgba(76,175,80,0.22)]"
                  : "border-[1.5px] border-[#E9E5DB] bg-white text-[#202020] hover:border-[#4CAF50] hover:text-[#168B20]"
              }`}
            >
              <Grid2X2 className="h-[15px] w-[15px] shrink-0 sm:h-4 sm:w-4" strokeWidth={2} />
              <span>All Products</span>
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
                  onClick={() => handleSelectCategory(cat._id)}
                  className={`inline-flex h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-3 text-[13px] font-semibold transition-all duration-300 ease-out sm:h-11 sm:px-6 sm:py-0 sm:text-[15px] ${
                    isActive
                      ? "border-[1.5px] border-[#4CAF50] bg-[#4CAF50] text-white shadow-[0_6px_18px_rgba(76,175,80,0.22)]"
                      : "border-[1.5px] border-[#E9E5DB] bg-white text-[#202020] hover:border-[#4CAF50] hover:text-[#168B20]"
                  }`}
                >
                  <Icon className="h-[15px] w-[15px] shrink-0 sm:h-4 sm:w-4" strokeWidth={2} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Carousel Area */}
        <div className="relative mt-4 sm:mt-7 md:px-14 lg:px-16">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 py-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-[35px]">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className="h-[290px] w-full animate-pulse rounded-3xl bg-[#FCE5F0]/50 lg:h-[355px]" />
                  <div className="mt-4 h-5 w-36 animate-pulse rounded-full bg-gray-200" />
                  <div className="mt-2 h-4 w-24 animate-pulse rounded-full bg-gray-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto my-8 flex max-w-md flex-col items-center rounded-3xl border border-[#EC168C]/30 bg-white px-6 py-8 text-center shadow-sm">
              <p className="text-sm font-semibold text-[#111111]">{error}</p>
              <button
                type="button"
                onClick={() => fetchFeaturedProducts(selectedCategory)}
                className="mt-4 rounded-full bg-[#249E18] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#1e8614]"
              >
                Try Again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="mx-auto my-8 flex max-w-md flex-col items-center rounded-3xl border border-[#EC168C]/30 bg-white px-6 py-10 text-center shadow-sm">
              <p className="text-base font-semibold text-[#111111]">
                No featured products found in this category.
              </p>
              <button
                type="button"
                onClick={() => handleSelectCategory("all")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#249E18] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#1e8614]"
              >
                <Grid2X2 className="h-4 w-4" />
                View All Products
              </button>
            </div>
          ) : (
            <>
              {/* Previous Carousel Arrow (outside left of cards) */}
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                disabled={!canScrollPrev}
                aria-label="Previous featured products"
                className="absolute left-0 top-[175px] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCE5F0] bg-white text-[#111111] shadow-[0_8px_24px_rgba(236,22,140,0.18)] transition duration-200 hover:scale-105 hover:border-[#EC168C] hover:text-[#EC168C] disabled:pointer-events-none disabled:opacity-35 md:flex lg:h-12 lg:w-12"
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={2.2} />
              </button>

              {/* Horizontal Carousel Track */}
              <div
                ref={trackRef}
                onScroll={updateScrollMetrics}
                className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto px-0.5 pb-4 pt-3 sm:gap-6 sm:px-1 sm:pb-6 sm:pt-4 lg:gap-[35px]"
              >
                {products.map((product, index) => {
                  const isPink = index % 2 === 0;
                  const media = product.media?.[0] || product.images?.[0];
                  const imageUrl = media?.url;
                  const mediaType = media?.type || media?.mediaType || "image";
                  const outOfStock = product.stock <= 0;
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
                      className="group flex w-[calc((100%-12px)/2)] max-w-none shrink-0 snap-start flex-col items-center sm:w-[calc((100%-24px)/2)] sm:max-w-none lg:w-[calc((100%-105px)/4)]"
                    >
                      {/* Hexagonal Product Image Frame */}
                      <div className="relative h-[168px] w-full transition-transform duration-300 group-hover:-translate-y-1.5 min-[375px]:h-[195px] min-[414px]:h-[214px] sm:h-[320px] lg:h-[355px]">
                        {/* Top-left Tilted Pill Badge */}
                        {badge && (
                          <span
                            className={`absolute left-1 top-2 z-20 inline-flex -rotate-[18deg] items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-[0_6px_14px_rgba(236,22,140,0.3)] sm:left-3 sm:top-6 sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[13px] ${
                              badge.outOfStock ? "bg-[#111111]" : "bg-[#EC168C]"
                            }`}
                          >
                            {badge.Icon && (
                              <badge.Icon className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
                            )}
                            <span>{badge.label}</span>
                          </span>
                        )}

                        {/* Full-Bleed Hexagonal Product Image Container (clip-path keeps border-to-border cover fit) */}
                        <Link
                          href={`/products/${product.slug}`}
                          style={{
                            clipPath:
                              "polygon(50% 2.5%, 97% 26%, 97% 74%, 50% 97.5%, 3% 74%, 3% 26%)",
                          }}
                          className={`relative z-0 block h-full w-full overflow-hidden ${
                            isPink ? "bg-[#FCE8F1]" : "bg-[#EAF8DD]"
                          }`}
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
                                sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 24vw"
                                priority={index < 4}
                                className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              />
                            )
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#168B20]/35">
                              <LeafIcon className="h-14 w-14" />
                            </div>
                          )}
                        </Link>

                        {/* Crisp Hexagon Outline Overlay */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 300 340"
                          preserveAspectRatio="none"
                          className={`pointer-events-none absolute inset-0 z-10 h-full w-full transition-all duration-300 ${
                            isPink
                              ? "drop-shadow-[0_10px_22px_rgba(236,22,140,0.16)] group-hover:drop-shadow-[0_14px_28px_rgba(236,22,140,0.24)]"
                              : "drop-shadow-[0_10px_22px_rgba(76,175,80,0.16)] group-hover:drop-shadow-[0_14px_28px_rgba(22,139,32,0.24)]"
                          }`}
                        >
                          <path
                            d={HEX_PATH}
                            fill="none"
                            stroke={isPink ? "#EC168C" : "#168B20"}
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      </div>

                      {/* Product Information Underneath Hexagon */}
                      <div className="mt-2.5 flex w-full flex-col items-center text-center sm:mt-3">
                        <Link href={`/products/${product.slug}`} className="max-w-full">
                          <h3 className="line-clamp-1 text-[13px] font-semibold leading-snug text-[#202020] transition-colors hover:text-[#EC168C] min-[375px]:text-[14px] sm:text-[17px]">
                            {product.name}
                          </h3>
                        </Link>

                        {/* Price + Discount + Circular Actions Row */}
                        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 sm:mt-2 sm:flex-nowrap sm:items-start sm:gap-3.5">
                          <div className="flex flex-col items-center sm:items-start">
                            <div className="flex items-baseline gap-1 sm:gap-1.5">
                              <span className="text-[16px] font-semibold leading-none tabular-nums text-[#168B20] sm:text-[20px]">
                                ₹{product.price}
                              </span>
                              {hasDiscount && (
                                <span className="text-[11px] font-medium tabular-nums text-[#666666] line-through sm:text-[14px]">
                                  ₹{product.compareAtPrice}
                                </span>
                              )}
                            </div>

                            {hasDiscount && discountPercent > 0 && (
                              <span className="mt-1 inline-flex items-center rounded-full bg-[#FCE8F1] px-2 py-0.5 text-[10px] font-semibold leading-tight text-[#EC168C] sm:mt-1.5 sm:px-2.5 sm:text-[13px]">
                                {discountPercent}% OFF
                              </span>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 pt-0.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product._id)}
                              aria-label={
                                isFav
                                  ? `Remove ${product.name} from wishlist`
                                  : `Add ${product.name} to wishlist`
                              }
                              aria-pressed={isFav}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/5 bg-white text-[#111111] shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition duration-200 hover:scale-105 hover:border-[#EC168C]/40 sm:h-10 sm:w-10"
                            >
                              <Heart
                                className={`h-4 w-4 transition-colors sm:h-5 sm:w-5 ${
                                  isFav
                                    ? "fill-[#EC168C] text-[#EC168C]"
                                    : "text-[#111111]"
                                }`}
                                strokeWidth={2}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => addItem(product, 1)}
                              disabled={outOfStock}
                              aria-label={
                                outOfStock
                                  ? `${product.name} is out of stock`
                                  : `Add ${product.name} to cart`
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4CAF50] text-white shadow-[0_6px_14px_rgba(76,175,80,0.28)] transition duration-200 hover:scale-105 hover:bg-[#168B20] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none sm:h-10 sm:w-10"
                            >
                              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Next Carousel Arrow (outside right of cards) */}
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                disabled={!canScrollNext}
                aria-label="Next featured products"
                className="absolute right-0 top-[175px] z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#FCE5F0] bg-white text-[#111111] shadow-[0_8px_24px_rgba(236,22,140,0.18)] transition duration-200 hover:scale-105 hover:border-[#EC168C] hover:text-[#EC168C] disabled:pointer-events-none disabled:opacity-35 md:flex lg:h-12 lg:w-12"
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2.2} />
              </button>

              {/* Centered Pagination Indicators */}
              {totalPages > 1 && (
                <div
                  role="tablist"
                  aria-label="Featured products carousel pages"
                  className="mt-3 flex items-center justify-center gap-2.5"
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
                        className={`h-2.5 rounded-full transition-all duration-200 ${
                          isDotActive
                            ? "w-5 bg-[#249E18]"
                            : "w-2.5 bg-[#D5D5D5] hover:bg-[#EC168C]/50"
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
