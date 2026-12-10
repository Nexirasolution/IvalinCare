"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { LeafIcon } from "./Icons";
import HomepageProductCard from "./HomepageProductCard";
import AllProductsCard, {
  getDiscountPercent,
  getProductBadge,
} from "./AllProductsCard";
import {
  SlidersHorizontal,
  Tag,
  IndianRupee,
  ChevronDown,
  ChevronUp,
  Check,
  PackageCheck,
  Percent,
  X,
  Flame,
  ArrowDownAZ,
  ArrowUpZA,
  Clock,
  LayoutGrid,
  List,
  ListFilter,
  Crown,
  Zap,
  Sparkles,
  Heart,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

const SORT_OPTIONS = [
  { value: "bestseller", label: "Bestseller", icon: Flame },
  { value: "name-asc", label: "A - Z (Alphabetical)", icon: ArrowDownAZ },
  { value: "name-desc", label: "Z - A (Reverse Alphabetical)", icon: ArrowUpZA },
  { value: "price-asc", label: "Price: Low to High", icon: Tag },
  { value: "price-desc", label: "Price: High to Low", icon: Tag },
  { value: "newest", label: "Newest Arrivals", icon: Clock },
  { value: "discount", label: "Highest Discount", icon: Percent },
];

const PAGE_SIZE_OPTIONS = [12, 24, 36, 48];

export default function ProductsGrid({ initialCategory = "", initialSearch = "" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { addItem } = useCart();

  // Read URL params for category, search, and page
  const urlCategoryParam = searchParams.get("category") ?? initialCategory;
  const urlSearchParam = searchParams.get("search") ?? initialSearch;
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const selectedCategories = useMemo(() => {
    if (!urlCategoryParam) return [];
    return urlCategoryParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [urlCategoryParam]);

  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(urlSearchParam || "");

  const [selectedBrands, setSelectedBrands] = useState([]);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minDiscount, setMinDiscount] = useState(0);

  const [sortBy, setSortBy] = useState("bestseller");
  const [sortOpen, setSortOpen] = useState(false);
  const [pageSize, setPageSize] = useState(12);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'list' | 'compact'

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [drawerTop, setDrawerTop] = useState(75);
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    price: true,
    brand: true,
    availability: false,
    discount: false,
  });

  const [wishlist, setWishlist] = useState([]);

  // Price slider state
  const maxCatalogPrice = useMemo(() => {
    if (!allProducts.length) return 2000;
    const highest = Math.max(...allProducts.map((p) => Number(p.price || 0)));
    return Math.max(2000, Math.ceil(highest / 100) * 100);
  }, [allProducts]);

  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [priceTouched, setPriceTouched] = useState(false);

  useEffect(() => {
    if (!priceTouched) {
      setPriceRange([0, maxCatalogPrice]);
    }
  }, [maxCatalogPrice, priceTouched]);

  // Keep search synced if URL search param changes (e.g. from Navbar search)
  useEffect(() => {
    setSearch(urlSearchParam || "");
  }, [urlSearchParam]);

  // Load wishlist from localStorage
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

  // Fetch active categories and all active products from existing backend APIs
  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [catRes, prodRes] = await Promise.all([
        fetch("/api/categories?activeOnly=true"),
        fetch("/api/products?activeOnly=true"),
      ]);
      if (!catRes.ok || !prodRes.ok) {
        throw new Error("Failed to load products.");
      }
      const [catData, prodData] = await Promise.all([
        catRes.json(),
        prodRes.json(),
      ]);
      setCategories(Array.isArray(catData?.categories) ? catData.categories : []);
      setAllProducts(Array.isArray(prodData?.products) ? prodData.products : []);
    } catch (err) {
      setError(err?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background page scroll and align drawer directly beneath visible sticky navbar
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const headerEl = document.querySelector("header");
    if (headerEl) {
      const rect = headerEl.getBoundingClientRect();
      const topOffset = rect.bottom > 0 ? Math.round(rect.bottom) : Math.round(rect.height || 75);
      setDrawerTop(Math.max(68, topOffset));
    }
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [mobileFiltersOpen]);

  // Close sort dropdown on outside click/touch or Escape
  const sortRef = useRef(null);
  useEffect(() => {
    function handleClickOutside(e) {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") {
        setSortOpen(false);
        setMobileFiltersOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const setPageInUrl = useCallback(
    (p) => {
      const params = new URLSearchParams(searchParams.toString());
      if (p > 1) {
        params.set("page", String(p));
      } else {
        params.delete("page");
      }
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const setCategoriesInUrl = useCallback(
    (nextCats) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextCats.length > 0) {
        params.set("category", nextCats.join(","));
      } else {
        params.delete("category");
      }
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const clearSearchInUrl = useCallback(() => {
    setSearch("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  // Compute dynamic counts from backend products
  const categoryCounts = useMemo(() => {
    const map = {};
    for (const p of allProducts) {
      const catId =
        typeof p.category === "object" && p.category !== null
          ? p.category._id
          : p.category;
      if (catId) {
        const key = String(catId);
        map[key] = (map[key] || 0) + 1;
      }
    }
    return map;
  }, [allProducts]);

  const brandOptions = useMemo(() => {
    const map = new Map();
    for (const p of allProducts) {
      const brand = String(p?.brand || "").trim();
      if (!brand) continue;
      map.set(brand, (map.get(brand) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [allProducts]);

  const inStockCount = useMemo(
    () => allProducts.filter((p) => Number(p.stock) > 0).length,
    [allProducts]
  );

  const discountCounts = useMemo(() => {
    return {
      10: allProducts.filter((p) => getDiscountPercent(p) >= 10).length,
      20: allProducts.filter((p) => getDiscountPercent(p) >= 20).length,
      30: allProducts.filter((p) => getDiscountPercent(p) >= 30).length,
    };
  }, [allProducts]);

  // Apply all filters & sorting
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    const matched = allProducts.filter((p) => {
      if (selectedCategories.length > 0) {
        const catId =
          typeof p.category === "object" && p.category !== null
            ? String(p.category._id)
            : String(p.category || "");
        if (!selectedCategories.includes(catId)) return false;
      }

      if (q) {
        const hay = [
          p.name,
          p.shortDescription,
          p.description,
          p.sku,
          p.brand,
          ...(Array.isArray(p.tags) ? p.tags : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const price = Number(p.price || 0);
      if (price < priceRange[0] || price > priceRange[1]) return false;

      if (selectedBrands.length > 0) {
        const b = String(p.brand || "").trim();
        if (!selectedBrands.includes(b)) return false;
      }

      if (inStockOnly && Number(p.stock) <= 0) return false;

      if (minDiscount > 0 && getDiscountPercent(p) < minDiscount) return false;

      return true;
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return String(a.name || "").localeCompare(String(b.name || ""));
        case "name-desc":
          return String(b.name || "").localeCompare(String(a.name || ""));
        case "price-asc":
          return Number(a.price || 0) - Number(b.price || 0);
        case "price-desc":
          return Number(b.price || 0) - Number(a.price || 0);
        case "newest":
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case "discount":
          return getDiscountPercent(b) - getDiscountPercent(a);
        case "bestseller":
        default: {
          const featDiff = Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
          if (featDiff !== 0) return featDiff;
          return String(a.sku || "").localeCompare(String(b.sku || ""));
        }
      }
    });

    return sorted;
  }, [
    allProducts,
    selectedCategories,
    search,
    priceRange,
    selectedBrands,
    inStockOnly,
    minDiscount,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, safePage, pageSize]);

  // Reset to page 1 when filters or page size change
  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (page !== 1) {
      setPageInUrl(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedBrands,
    inStockOnly,
    minDiscount,
    priceRange,
    sortBy,
    pageSize,
  ]);

  function toggleCategory(catId) {
    const id = String(catId);
    const exists = selectedCategories.includes(id);
    const next = exists
      ? selectedCategories.filter((c) => c !== id)
      : [...selectedCategories, id];
    setCategoriesInUrl(next);
  }

  function toggleBrand(brandName) {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    );
  }

  function toggleSection(key) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleMinPriceInput(raw) {
    setPriceTouched(true);
    const val = Math.max(0, Math.min(Number(raw || 0), priceRange[1]));
    setPriceRange([val, priceRange[1]]);
  }

  function handleMaxPriceInput(raw) {
    setPriceTouched(true);
    const parsed = raw === "" ? maxCatalogPrice : Number(raw);
    const val = Math.min(maxCatalogPrice, Math.max(parsed, priceRange[0]));
    setPriceRange([priceRange[0], val]);
  }

  function clearAllFilters() {
    setCategoriesInUrl([]);
    setSearch("");
    setSelectedBrands([]);
    setInStockOnly(false);
    setMinDiscount(0);
    setPriceTouched(false);
    setPriceRange([0, maxCatalogPrice]);
    setSortBy("bestseller");
    if (urlSearchParam) {
      router.push(pathname, { scroll: false });
    }
  }

  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    (inStockOnly ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < maxCatalogPrice ? 1 : 0) +
    (search.trim() ? 1 : 0);

  function goToPage(p) {
    if (p < 1 || p > totalPages) return;
    setPageInUrl(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getPageNumbers() {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - safePage) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  }

  function handleBuyNow(product) {
    addItem(product, 1);
    router.push("/checkout");
  }

  const activeSortOption =
    SORT_OPTIONS.find((o) => o.value === sortBy) || SORT_OPTIONS[0];

  const minPercent = (priceRange[0] / maxCatalogPrice) * 100;
  const maxPercent = (priceRange[1] / maxCatalogPrice) * 100;

  const visibleBrands = showAllBrands ? brandOptions : brandOptions.slice(0, 5);

  const filterSectionsContent = (
    <div className="space-y-5">

      {/* Category Filter */}
      <div className="border-b border-[#E5E7EB] pb-4">
        <button
          type="button"
          onClick={() => toggleSection("category")}
          className="flex w-full items-center justify-between py-1 text-left"
        >
          <span className="flex items-center gap-2 text-[15px] font-bold text-[#171717]">
            <Tag className="h-4 w-4 text-[#43AE55]" strokeWidth={2.1} />
            <span>Category</span>
          </span>
          {expandedSections.category ? (
            <ChevronUp className="h-4 w-4 text-[#555555]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#555555]" />
          )}
        </button>

        {expandedSections.category && (
          <div className="mt-3 space-y-1.5">
            {/* All Categories Row */}
            <button
              type="button"
              onClick={() => setCategoriesInUrl([])}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                selectedCategories.length === 0
                  ? "bg-[#EAF8DD] font-bold text-[#249E18]"
                  : "text-[#333333] hover:bg-[#F5F9F4]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    selectedCategories.length === 0
                      ? "border-[#43AE55] bg-[#43AE55] text-white"
                      : "border-[#CCCCCC] bg-white"
                  }`}
                >
                  {selectedCategories.length === 0 && (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  )}
                </span>
                <span>All Categories</span>
              </span>
              <span className="text-xs font-semibold opacity-80">
                ({allProducts.length})
              </span>
            </button>

            {/* Backend Categories */}
            {categories.map((cat) => {
              const checked = selectedCategories.includes(String(cat._id));
              const count = categoryCounts[String(cat._id)] || 0;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => toggleCategory(cat._id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                    checked
                      ? "bg-[#EAF8DD] font-bold text-[#249E18]"
                      : "text-[#333333] hover:bg-[#F5F9F4]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? "border-[#43AE55] bg-[#43AE55] text-white"
                          : "border-[#CCCCCC] bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className="ml-2 shrink-0 text-xs font-medium text-[#777777]">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Range Filter */}
      <div className="border-b border-[#E5E7EB] pb-4">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          className="flex w-full items-center justify-between py-1 text-left"
        >
          <span className="flex items-center gap-2 text-[15px] font-bold text-[#171717]">
            <IndianRupee className="h-4 w-4 text-[#43AE55]" strokeWidth={2.1} />
            <span>Price Range</span>
          </span>
          {expandedSections.price ? (
            <ChevronUp className="h-4 w-4 text-[#555555]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#555555]" />
          )}
        </button>

        {expandedSections.price && (
          <div className="mt-4">
            {/* Dual Range Slider */}
            <div className="relative flex h-6 items-center">
              <div className="h-1.5 w-full rounded-full bg-[#EAEAEA]" />
              <div
                className="absolute h-1.5 rounded-full bg-[#43AE55]"
                style={{
                  left: `${minPercent}%`,
                  width: `${Math.max(0, maxPercent - minPercent)}%`,
                }}
              />
              <input
                type="range"
                min={0}
                max={maxCatalogPrice}
                step={10}
                value={priceRange[0]}
                aria-label="Minimum price"
                onChange={(e) => {
                  setPriceTouched(true);
                  const val = Math.min(Number(e.target.value), priceRange[1] - 10);
                  setPriceRange([Math.max(0, val), priceRange[1]]);
                }}
                className="dual-range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
              />
              <input
                type="range"
                min={0}
                max={maxCatalogPrice}
                step={10}
                value={priceRange[1]}
                aria-label="Maximum price"
                onChange={(e) => {
                  setPriceTouched(true);
                  const val = Math.max(Number(e.target.value), priceRange[0] + 10);
                  setPriceRange([priceRange[0], Math.min(maxCatalogPrice, val)]);
                }}
                className="dual-range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
              />
            </div>

            {/* Editable Min / Max Inputs */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <label className="flex flex-1 items-center gap-1 rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-sm focus-within:border-[#43AE55]">
                <span className="text-xs font-semibold text-[#777777]">₹</span>
                <input
                  type="number"
                  min={0}
                  max={priceRange[1]}
                  value={priceRange[0]}
                  onChange={(e) => handleMinPriceInput(e.target.value)}
                  aria-label="Minimum price input"
                  className="w-full min-w-0 bg-transparent text-sm font-semibold text-[#171717] outline-none focus-visible:!outline-none"
                />
              </label>
              <span className="text-xs text-[#999999]">–</span>
              <label className="flex flex-1 items-center gap-1 rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-sm focus-within:border-[#43AE55]">
                <span className="text-xs font-semibold text-[#777777]">₹</span>
                <input
                  type="number"
                  min={priceRange[0]}
                  max={maxCatalogPrice}
                  value={priceRange[1]}
                  onChange={(e) => handleMaxPriceInput(e.target.value)}
                  aria-label="Maximum price input"
                  className="w-full min-w-0 bg-transparent text-sm font-semibold text-[#171717] outline-none focus-visible:!outline-none"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Brand Filter (only populated from real backend product data) */}
      {brandOptions.length > 0 && (
        <div className="border-b border-[#E5E7EB] pb-4">
          <button
            type="button"
            onClick={() => toggleSection("brand")}
            className="flex w-full items-center justify-between py-1 text-left"
          >
            <span className="flex items-center gap-2 text-[15px] font-bold text-[#171717]">
              <Tag className="h-4 w-4 text-[#43AE55]" strokeWidth={2.1} />
              <span>Brand</span>
            </span>
            {expandedSections.brand ? (
              <ChevronUp className="h-4 w-4 text-[#555555]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#555555]" />
            )}
          </button>

          {expandedSections.brand && (
            <div className="mt-3 space-y-1.5">
              {visibleBrands.map((b) => {
                const checked = selectedBrands.includes(b.name);
                return (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => toggleBrand(b.name)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                      checked
                        ? "bg-[#EAF8DD] font-bold text-[#249E18]"
                        : "text-[#333333] hover:bg-[#F5F9F4]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#43AE55] bg-[#43AE55] text-white"
                            : "border-[#CCCCCC] bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span className="truncate">{b.name}</span>
                    </span>
                    <span className="ml-2 shrink-0 text-xs text-[#777777]">
                      ({b.count})
                    </span>
                  </button>
                );
              })}

              {brandOptions.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllBrands((v) => !v)}
                  className="mt-1 inline-flex items-center gap-1 px-3 text-xs font-semibold text-[#43AE55] hover:underline"
                >
                  <span>{showAllBrands ? "Show Less" : "Show More"}</span>
                  {showAllBrands ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Availability Filter */}
      <div className="border-b border-[#E5E7EB] pb-4">
        <button
          type="button"
          onClick={() => toggleSection("availability")}
          className="flex w-full items-center justify-between py-1 text-left"
        >
          <span className="flex items-center gap-2 text-[15px] font-bold text-[#171717]">
            <PackageCheck className="h-4 w-4 text-[#43AE55]" strokeWidth={2.1} />
            <span>Availability</span>
          </span>
          {expandedSections.availability ? (
            <ChevronUp className="h-4 w-4 text-[#555555]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#555555]" />
          )}
        </button>

        {expandedSections.availability && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                inStockOnly
                  ? "bg-[#EAF8DD] font-bold text-[#249E18]"
                  : "text-[#333333] hover:bg-[#F5F9F4]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    inStockOnly
                      ? "border-[#43AE55] bg-[#43AE55] text-white"
                      : "border-[#CCCCCC] bg-white"
                  }`}
                >
                  {inStockOnly && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                <span>In Stock Only</span>
              </span>
              <span className="text-xs text-[#777777]">({inStockCount})</span>
            </button>
          </div>
        )}
      </div>

      {/* Discount Percentage Filter */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection("discount")}
          className="flex w-full items-center justify-between py-1 text-left"
        >
          <span className="flex items-center gap-2 text-[15px] font-bold text-[#171717]">
            <Percent className="h-4 w-4 text-[#43AE55]" strokeWidth={2.1} />
            <span>Discount Percentage</span>
          </span>
          {expandedSections.discount ? (
            <ChevronUp className="h-4 w-4 text-[#555555]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#555555]" />
          )}
        </button>

        {expandedSections.discount && (
          <div className="mt-3 space-y-1.5">
            {[10, 20, 30].map((pct) => {
              const active = minDiscount === pct;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setMinDiscount(active ? 0 : pct)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                    active
                      ? "bg-[#EAF8DD] font-bold text-[#249E18]"
                      : "text-[#333333] hover:bg-[#F5F9F4]"
                  }`}
                >
                  <span>{pct}% OFF &amp; above</span>
                  <span className="text-xs text-[#777777]">
                    ({discountCounts[pct]})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* Custom styling for dual range slider thumbs */}
      <style jsx>{`
        .dual-range-thumb::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          pointer-events: auto;
          height: 18px;
          width: 18px;
          border-radius: 9999px;
          background: #43ae55;
          border: 2.5px solid #ffffff;
          box-shadow: 0 2px 8px rgba(67, 174, 85, 0.35);
          cursor: pointer;
        }
        .dual-range-thumb::-moz-range-thumb {
          pointer-events: auto;
          height: 18px;
          width: 18px;
          border-radius: 9999px;
          background: #43ae55;
          border: 2.5px solid #ffffff;
          box-shadow: 0 2px 8px rgba(67, 174, 85, 0.35);
          cursor: pointer;
        }
      `}</style>

      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Product filters"
        className="hidden w-[320px] shrink-0 rounded-[22px] border border-[#E5E7EB] bg-white p-[25px] shadow-[0_6px_18px_rgba(0,0,0,0.04)] lg:block xl:w-[340px]"
      >
        <div className="mb-5 flex items-center justify-between border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-5 w-5 text-[#171717]" strokeWidth={2} />
            <h2 className="text-lg font-bold text-[#171717]">Filters</h2>
          </div>

          <button
            type="button"
            onClick={clearAllFilters}
            className="text-sm font-semibold text-[#43AE55] transition hover:underline"
          >
            Clear All
          </button>
        </div>
        {filterSectionsContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Filter Drawer (Portal avoids footer z-index trap & stays between Navbar and BottomNav) */}
      {mounted &&
        mobileFiltersOpen &&
        createPortal(
          <div
            style={{ top: `${drawerTop}px` }}
            className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-[45] flex md:bottom-0 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            {/* Semi-transparent dark backdrop between Navbar and BottomNav */}
            <div
              style={{ top: `${drawerTop}px` }}
              className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] touch-none overscroll-none bg-black/45 backdrop-blur-[1px] md:bottom-0"
              onClick={() => setMobileFiltersOpen(false)}
            />

            {/* Drawer Panel: fixed header + scrollable filter sections + fixed bottom Show Results */}
            <div className="relative z-10 flex h-full w-[88vw] max-w-[340px] flex-col bg-white shadow-2xl">
              {/* Fixed Header */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 shrink-0 text-[#171717]" strokeWidth={2} />
                  <h2 className="text-base font-bold text-[#171717]">Filters</h2>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-sm font-semibold text-[#43AE55] transition hover:underline"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18] transition hover:bg-[#d8f3c2]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Filter Sections */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                {filterSectionsContent}
              </div>

              {/* Fixed Bottom CTA */}
              <div className="shrink-0 border-t border-[#E5E7EB] bg-white px-5 py-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full rounded-[12px] bg-[#43AE55] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#369A48]"
                >
                  Show {filteredProducts.length} Results
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Right Product Section */}
      <div className="min-w-0 flex-1 rounded-[22px] border border-[#E5E7EB] bg-white p-4 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-5">
        {/* Product Toolbar (Mobile Row 1: Filters left + Sort right; Tablet/Desktop untouched) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5E7EB] pb-3.5 sm:gap-3 sm:pb-4">
          {/* Mobile Filter Trigger */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="order-1 inline-flex items-center gap-2 rounded-[12px] border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm font-semibold text-[#171717] transition hover:border-[#43AE55] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#43AE55]" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#43AE55] px-1 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Dynamic Count + Search Tag (Row 2 on mobile, beside Filters / Left on Tablet & Desktop) */}
          <div className="order-3 flex w-full flex-wrap items-center gap-2.5 pt-0.5 sm:order-1 sm:w-auto sm:gap-3 sm:pt-0">
            <p className="text-sm font-bold text-[#171717] sm:text-[19px]">
              {loading
                ? "Loading Products..."
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1 ? "Product" : "Products"
                  } Found`}
            </p>

            {search.trim() && (
              <button
                type="button"
                onClick={clearSearchInUrl}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#EAF8DD] px-3 py-1 text-xs font-semibold text-[#249E18] transition hover:bg-[#d8f3c2]"
              >
                <span>&ldquo;{search}&rdquo;</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right: Sort Dropdown (Right on Mobile Row 1) + Tablet/Desktop Per Page + View Switcher */}
          <div className="order-2 flex items-center gap-2.5 sm:order-2 sm:gap-3">
            {/* Sort Dropdown */}
            <div className="relative flex items-center gap-2" ref={sortRef}>
              <span className="hidden text-sm font-medium text-[#555555] sm:inline">
                Sort by:
              </span>
              <button
                type="button"
                onClick={() => setSortOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className={`inline-flex max-w-[52vw] items-center gap-2 rounded-[12px] border bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] transition sm:max-w-none sm:px-4 sm:py-2.5 sm:text-sm ${
                  sortOpen
                    ? "border-[#43AE55] ring-2 ring-[#43AE55]/15"
                    : "border-[#E5E5E5] hover:border-[#43AE55]"
                }`}
              >
                <activeSortOption.icon className="h-3.5 w-3.5 shrink-0 text-[#43AE55] sm:h-4 sm:w-4" />
                <span className="truncate whitespace-nowrap">{activeSortOption.label}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#555555] transition-transform sm:h-4 sm:w-4 ${
                    sortOpen ? "rotate-180 text-[#43AE55]" : ""
                  }`}
                />
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  aria-label="Sort products"
                  className="absolute right-0 top-full z-40 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-[12px] border border-[#E5E5E5] bg-white p-1.5 shadow-[0_8px_25px_rgba(0,0,0,0.12)]"
                >
                  {SORT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = sortBy === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setSortBy(opt.value);
                          setSortOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-left text-sm transition ${
                          selected
                            ? "bg-[#EAF8DD]/70 font-semibold text-[#249E18]"
                            : "text-[#171717] hover:bg-[#F8F9FB]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              selected ? "text-[#249E18]" : "text-[#555555]"
                            }`}
                          />
                          <span className="truncate">{opt.label}</span>
                        </span>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-[#249E18]" strokeWidth={2.5} />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Show Items Per Page Dropdown (hidden on mobile, preserved on tablet/desktop) */}
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-medium text-[#555555]">
                Show:
              </span>
              <div className="relative">
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  aria-label="Products per page"
                  className="appearance-none rounded-[12px] border border-[#E5E5E5] bg-white py-2 pl-3.5 pr-8 text-xs font-semibold text-[#171717] outline-none focus-visible:!outline-none transition hover:border-[#43AE55] focus:border-[#43AE55] focus:ring-2 focus:ring-[#43AE55]/15 sm:py-2.5 sm:pl-4 sm:pr-9 sm:text-sm"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size} per page
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#555555]" />
              </div>
            </div>

            {/* View Switcher (Grid only on mobile; Grid/List/Compact preserved on tablet & desktop) */}
            <div
              className="hidden items-center gap-1.5 sm:flex"
              role="group"
              aria-label="Product layout view"
            >
              {[
                { id: "grid", label: "Grid View", Icon: LayoutGrid },
                { id: "list", label: "List View", Icon: List },
                { id: "compact", label: "Compact List View", Icon: ListFilter },
              ].map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    aria-label={label}
                    aria-pressed={active}
                    title={label}
                    className={`flex h-9 w-9 items-center justify-center rounded-[12px] border transition sm:h-10 sm:w-10 ${
                      active
                        ? "border-[#43AE55] bg-[#43AE55] text-white shadow-sm"
                        : "border-[#E5E5E5] bg-white text-[#171717] hover:border-[#43AE55] hover:text-[#43AE55]"
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2.1} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Filter Summary Chips (when any filter is active) */}
        {activeFilterCount > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {selectedCategories.map((catId) => {
              const cat = categories.find((c) => String(c._id) === catId);
              if (!cat) return null;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => toggleCategory(catId)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8DD] px-3 py-1 text-xs font-semibold text-[#249E18]"
                >
                  <span>{cat.name}</span>
                  <X className="h-3 w-3" />
                </button>
              );
            })}
            {selectedBrands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => toggleBrand(brand)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8DD] px-3 py-1 text-xs font-semibold text-[#249E18]"
              >
                <span>{brand}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
            {(priceRange[0] > 0 || priceRange[1] < maxCatalogPrice) && (
              <button
                type="button"
                onClick={() => {
                  setPriceTouched(false);
                  setPriceRange([0, maxCatalogPrice]);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8DD] px-3 py-1 text-xs font-semibold text-[#249E18]"
              >
                <span>
                  ₹{priceRange[0]} – ₹{priceRange[1]}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}
            {inStockOnly && (
              <button
                type="button"
                onClick={() => setInStockOnly(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8DD] px-3 py-1 text-xs font-semibold text-[#249E18]"
              >
                <span>In Stock</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {minDiscount > 0 && (
              <button
                type="button"
                onClick={() => setMinDiscount(0)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8DD] px-3 py-1 text-xs font-semibold text-[#249E18]"
              >
                <span>{minDiscount}%+ OFF</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {/* Product List States */}
        {loading ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[320px] animate-pulse rounded-[14px] border border-[#E8E9EB] bg-[#F3F4F6]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="my-12 flex flex-col items-center rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] px-6 py-10 text-center">
            <p className="text-base font-bold text-[#171717]">{error}</p>
            <button
              type="button"
              onClick={loadCatalog}
              className="mt-4 rounded-[12px] bg-[#43AE55] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#369A48]"
            >
              Retry
            </button>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="my-14 flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18]">
              <LeafIcon className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#171717]">
              No products match your filters
            </h3>
            <p className="mt-1 text-sm text-[#777777]">
              Try adjusting your category, price range, or search query.
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 rounded-[12px] bg-[#43AE55] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#369A48]"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* VIEW 1: GRID VIEW (Always visible on mobile; active on sm+ when viewMode === 'grid') */}
            <div
              className={`mt-5 grid grid-cols-2 gap-3.5 sm:gap-[20px] lg:grid-cols-4 ${
                viewMode === "grid" ? "" : "sm:hidden"
              }`}
            >
              {paginatedProducts.map((product, index) => (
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

            {/* VIEW 2: LIST VIEW (Tablet & Desktop only) */}
            {viewMode === "list" && (
              <div className="mt-5 hidden flex-col gap-4 sm:flex">
                {paginatedProducts.map((product) => {
                  const media = product.media?.[0] || product.images?.[0];
                  const imageUrl = media?.url;
                  const mediaType = media?.type || media?.mediaType || "image";
                  const outOfStock = Number(product.stock) <= 0;
                  const discountPercent = getDiscountPercent(product);
                  const hasDiscount = discountPercent > 0;
                  const badge = getProductBadge(product);
                  const isFav = wishlist.includes(product._id);
                  const badgeBg =
                    badge?.label === "New"
                      ? "bg-[#4CAF50]"
                      : badge?.label === "Out of Stock"
                        ? "bg-[#171717]"
                        : "bg-[#FF9800]";

                  return (
                    <article
                      key={product._id}
                      className="group flex flex-col gap-4 rounded-[14px] border border-[#E8E9EB] bg-white p-4 shadow-[0_6px_18px_rgba(0,0,0,0.04)] transition-all duration-[250ms] ease-out hover:-translate-y-[2px] hover:border-[#4CAF50]/60 hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      {/* Left Image */}
                      <Link
                        href={`/products/${product.slug}`}
                        className="relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#E5E7EB] bg-white sm:w-44"
                      >
                        {badge && (
                          <span
                            className={`absolute left-2.5 top-2.5 z-10 rounded-[8px] px-[10px] py-[5px] text-[12px] font-bold leading-none text-white ${badgeBg}`}
                          >
                            {badge.label}
                          </span>
                        )}
                        {imageUrl ? (
                          mediaType === "video" ? (
                            <video
                              src={imageUrl}
                              muted
                              autoPlay
                              loop
                              playsInline
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Image
                              src={imageUrl}
                              alt={product.name}
                              fill
                              sizes="176px"
                              className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          )
                        ) : (
                          <LeafIcon className="h-10 w-10 text-[#43AE55]/30" />
                        )}
                      </Link>

                      {/* Center Details */}
                      <div className="min-w-0 flex-1">
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="text-lg font-semibold text-[#171717] transition-colors group-hover:text-[#4CAF50]">
                            {product.name}
                          </h3>
                        </Link>
                        {(product.shortDescription || product.description) && (
                          <p className="mt-2 line-clamp-2 text-sm text-[#737373]">
                            {product.shortDescription || product.description}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                          <span className="text-2xl font-bold text-[#249E18] tabular-nums">
                            ₹{product.price}
                          </span>
                          {hasDiscount && (
                            <span className="text-sm text-[#777777] line-through tabular-nums">
                              ₹{product.compareAtPrice}
                            </span>
                          )}
                          {hasDiscount && (
                            <span className="rounded-full bg-[#EAF8DD] px-2.5 py-0.5 text-xs font-bold text-[#249E18]">
                              {discountPercent}% OFF
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Actions */}
                      <div className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:items-end">
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product._id)}
                          aria-label="Toggle wishlist"
                          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-200 ${
                            isFav
                              ? "border-[#4CAF50]/45 bg-[#EAF8DD] text-[#249E18]"
                              : "border-[#E5E7EB] bg-[#F3F4F6] text-[#171923] hover:border-[#4CAF50]/50 hover:bg-[#EAF8DD] hover:text-[#249E18]"
                          }`}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isFav ? "fill-[#249E18] text-[#249E18]" : "text-[#171923]"
                            }`}
                          />
                        </button>
                        <div className="flex flex-1 gap-2.5 sm:flex-none">
                          <button
                            type="button"
                            onClick={() => addItem(product, 1)}
                            disabled={outOfStock}
                            className="inline-flex h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border-[1.5px] border-[#43AE55] bg-white px-4 text-sm font-semibold text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:text-[#737373] disabled:hover:bg-white"
                          >
                            <ShoppingCart className="h-4 w-4 shrink-0" />
                            <span>Add to Cart</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBuyNow(product)}
                            disabled={outOfStock}
                            className="inline-flex h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border-[1.5px] border-[#43AE55] bg-[#43AE55] px-4 text-sm font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48] disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:bg-[#D1D5DB]"
                          >
                            <Zap className="h-4 w-4 shrink-0 fill-current" />
                            <span>Buy Now</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* VIEW 3: COMPACT LIST VIEW (Tablet & Desktop only) */}
            {viewMode === "compact" && (
              <div className="mt-5 hidden divide-y divide-[#E5E7EB] rounded-[14px] border border-[#E5E7EB] bg-white sm:block">
                {paginatedProducts.map((product) => {
                  const media = product.media?.[0] || product.images?.[0];
                  const imageUrl = media?.url;
                  const mediaType = media?.type || media?.mediaType || "image";
                  const outOfStock = Number(product.stock) <= 0;
                  const discountPercent = getDiscountPercent(product);
                  const hasDiscount = discountPercent > 0;

                  return (
                    <article
                      key={product._id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 sm:flex-nowrap sm:px-4"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Link
                          href={`/products/${product.slug}`}
                          className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#F3F3F3] bg-white p-1"
                        >
                          {imageUrl && mediaType !== "video" ? (
                            <Image
                              src={imageUrl}
                              alt={product.name}
                              fill
                              sizes="56px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <LeafIcon className="h-6 w-6 text-[#249E18]/35" />
                          )}
                        </Link>
                        <div className="min-w-0">
                          <Link href={`/products/${product.slug}`}>
                            <h3 className="truncate text-sm font-semibold text-[#171717] hover:text-[#4CAF50] sm:text-base">
                              {product.name}
                            </h3>
                          </Link>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-[#249E18] tabular-nums sm:text-lg">
                            ₹{product.price}
                          </span>
                          {hasDiscount && (
                            <span className="rounded-full bg-[#EAF8DD] px-2 py-0.5 text-[11px] font-bold text-[#249E18]">
                              {discountPercent}% OFF
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => addItem(product, 1)}
                          disabled={outOfStock}
                          aria-label={`Add ${product.name} to cart`}
                          className="flex h-10 w-10 items-center justify-center rounded-[12px] border-[1.5px] border-[#43AE55] bg-white text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:text-[#737373] disabled:hover:bg-white"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBuyNow(product)}
                          disabled={outOfStock}
                          className="inline-flex h-10 items-center gap-1.5 rounded-[12px] border-[1.5px] border-[#43AE55] bg-[#43AE55] px-4 text-xs font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48] disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:bg-[#D1D5DB]"
                        >
                          <Zap className="h-3.5 w-3.5 fill-current" />
                          <span>Buy Now</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#E5E7EB] pt-5 sm:flex-row">
                <p className="text-xs font-medium text-[#777777] sm:text-sm">
                  Showing {(safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, filteredProducts.length)} of{" "}
                  {filteredProducts.length} products
                </p>

                <nav aria-label="Pagination" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                    aria-label="Previous page"
                    className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#171717] transition hover:border-[#43AE55] hover:text-[#43AE55] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>

                  {getPageNumbers().map((p, idx) =>
                    p === "..." ? (
                      <span key={`ellipsis-${idx}`} className="px-2 text-xs text-[#777777]">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => goToPage(p)}
                        aria-current={p === safePage ? "page" : undefined}
                        className={`h-9 w-9 rounded-[10px] text-xs font-bold transition ${
                          p === safePage
                            ? "bg-[#43AE55] text-white"
                            : "border border-[#E5E7EB] bg-white text-[#171923] hover:border-[#43AE55] hover:text-[#43AE55]"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                    aria-label="Next page"
                    className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#171717] transition hover:border-[#43AE55] hover:text-[#43AE55] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
