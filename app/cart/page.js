"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { LeafIcon } from "@/components/Icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ChevronRight,
  ShoppingCart,
  Trash2,
  Star,
  Minus,
  Plus,
  ShoppingBag,
  Ticket,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { items, addItem, updateQuantity, removeItem, clearCart, hydrated } =
    useCart();

  const [settings, setSettings] = useState({
    freeShipping: 999,
    shippingFee: 49,
  });
  const [catalogMap, setCatalogMap] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectionInit, setSelectionInit] = useState(false);

  const [confirmClear, setConfirmClear] = useState(false);
  const [removedUndo, setRemovedUndo] = useState(null);

  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState({
    status: "idle",
    text: "",
  });

  // Load store settings & live product metadata (compareAtPrice, stock, ratings)
  useEffect(() => {
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) setSettings(data.settings);
      })
      .catch(() => {});

    fetch("/api/products?activeOnly=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.products)) {
          const map = {};
          for (const p of data.products) {
            map[String(p._id)] = p;
          }
          setCatalogMap(map);
        }
      })
      .catch(() => {});
  }, []);

  // Initialize / sync selected items with cart items
  useEffect(() => {
    if (!hydrated) return;
    if (!selectionInit) {
      setSelectedIds(items.map((i) => String(i.productId)));
      setSelectionInit(true);
      return;
    }
    setSelectedIds((prev) => {
      const currentIds = new Set(items.map((i) => String(i.productId)));
      const kept = prev.filter((id) => currentIds.has(id));
      // Auto-select newly added items
      const prevSet = new Set(prev);
      for (const item of items) {
        const id = String(item.productId);
        if (!prevSet.has(id) && !kept.includes(id)) {
          kept.push(id);
        }
      }
      return kept;
    });
  }, [hydrated, items, selectionInit]);

  const toggleSelectItem = useCallback((productId) => {
    const id = String(productId);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const handleRemoveItem = useCallback(
    (item) => {
      removeItem(item.productId);
      setRemovedUndo({ ...item });
    },
    [removeItem]
  );

  const handleUndoRemove = useCallback(() => {
    if (!removedUndo) return;
    addItem(
      {
        _id: removedUndo.productId,
        slug: removedUndo.slug,
        name: removedUndo.name,
        price: removedUndo.price,
        unit: removedUndo.unit,
        media: removedUndo.image ? [{ url: removedUndo.image, type: "image" }] : [],
        stock: removedUndo.stock,
      },
      removedUndo.quantity
    );
    setRemovedUndo(null);
  }, [addItem, removedUndo]);

  const handleClearCart = useCallback(() => {
    clearCart();
    setConfirmClear(false);
    setRemovedUndo(null);
  }, [clearCart]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      setCouponMessage({
        status: "error",
        text: "Please enter a coupon code.",
      });
      return;
    }
    setCouponMessage({
      status: "error",
      text: "Invalid or expired coupon code.",
    });
  };

  // Enrich cart items with live backend product data when available
  const enrichedItems = useMemo(() => {
    return items.map((item) => {
      const live = catalogMap[String(item.productId)];
      const livePrice = live ? Number(live.price) : Number(item.price);
      const compareAtPrice = live ? Number(live.compareAtPrice || 0) : 0;
      const stock = live ? Number(live.stock) : Number(item.stock || 99);
      const rating = live
        ? Number(live.rating ?? live.averageRating ?? 0)
        : 0;
      const reviewCount = live
        ? Number(live.reviewCount ?? live.numReviews ?? 0)
        : 0;
      const hasDiscount = compareAtPrice > livePrice && compareAtPrice > 0;
      const discountPercent = hasDiscount
        ? Math.round(((compareAtPrice - livePrice) / compareAtPrice) * 100)
        : 0;

      return {
        ...item,
        price: livePrice,
        compareAtPrice,
        stock,
        rating: Number.isFinite(rating) ? rating : 0,
        reviewCount: Number.isFinite(reviewCount) ? reviewCount : 0,
        hasDiscount,
        discountPercent,
      };
    });
  }, [items, catalogMap]);

  const selectedItems = useMemo(
    () =>
      enrichedItems.filter((i) => selectedIds.includes(String(i.productId))),
    [enrichedItems, selectedIds]
  );

  const totalQuantityAll = useMemo(
    () => items.reduce((sum, i) => sum + Number(i.quantity || 0), 0),
    [items]
  );

  const selectedCount = useMemo(
    () => selectedItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0),
    [selectedItems]
  );

  const selectedSubtotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, i) => sum + Number(i.price) * Number(i.quantity),
        0
      ),
    [selectedItems]
  );

  const selectedMrpTotal = useMemo(
    () =>
      selectedItems.reduce((sum, i) => {
        const unitMrp = i.hasDiscount ? i.compareAtPrice : i.price;
        return sum + Number(unitMrp) * Number(i.quantity);
      }, 0),
    [selectedItems]
  );

  const productSavings = Math.max(0, selectedMrpTotal - selectedSubtotal);
  const freeShippingThreshold = Number(settings?.freeShipping ?? 999);
  const defaultShippingFee = Number(settings?.shippingFee ?? 49);
  const deliveryCharge =
    selectedSubtotal === 0
      ? 0
      : selectedSubtotal >= freeShippingThreshold
      ? 0
      : defaultShippingFee;

  const finalTotal = selectedSubtotal + deliveryCharge;

  const handleProceedToCheckout = () => {
    if (selectedItems.length === 0) return;
    router.push("/checkout");
  };

  if (!hydrated) return null;

  return (
    <div className="min-h-screen bg-[#FFFAFC] text-[#171717]">
      <Navbar settings={settings} />

      {/* Page Header & Banner */}
      <section className="relative overflow-hidden border-b border-[#F4C9DF]/40 bg-gradient-to-r from-white via-[#FFF8FB] to-[#FCE5F0]/65">
        <svg
          aria-hidden="true"
          viewBox="0 0 700 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-[58%] max-w-[680px]"
        >
          <defs>
            <linearGradient id="cartBannerWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCE5F0" stopOpacity="0.2" />
              <stop offset="55%" stopColor="#FBCFE8" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#F9A8D4" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path
            d="M120,180 C210,120 285,35 425,45 C540,54 615,15 700,0 L700,180 Z"
            fill="url(#cartBannerWave)"
          />
        </svg>

        <div className="relative z-10 mx-auto flex min-h-[125px] max-w-[1440px] items-center justify-between gap-6 px-4 py-5 sm:px-6 lg:min-h-[150px] lg:px-9 lg:py-4">
          <div>
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-medium text-[#777777] sm:text-sm"
            >
              <Link href="/" className="text-[#555555] transition hover:text-[#EC168C]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#999999]" />
              <span className="font-semibold text-[#EC168C]">Your Cart</span>
            </nav>

            <div className="mt-1.5 flex items-center gap-2.5">
              <h1 className="font-display text-3xl font-bold italic leading-[1.1] tracking-tight sm:text-4xl lg:text-[46px]">
                <span className="text-[#168B20]">Your</span>{" "}
                <span className="text-[#EC168C]">Cart</span>
              </h1>

              {/* Small green leaf beside heading */}
              <svg
                aria-hidden="true"
                viewBox="0 0 40 36"
                fill="none"
                className="-mt-4 h-7 w-7 shrink-0 sm:h-8 sm:w-8"
              >
                <defs>
                  <linearGradient id="cartLeafGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#249E18" />
                    <stop offset="100%" stopColor="#84E148" />
                  </linearGradient>
                </defs>
                <path
                  d="M4,30 C6,12 20,4 36,6 C28,22 18,28 4,30 Z"
                  fill="url(#cartLeafGrad)"
                />
                <path
                  d="M5,29 C14,21 24,14 33,8"
                  stroke="#ECFCCB"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeOpacity="0.7"
                />
              </svg>
            </div>

            <p className="mt-1.5 text-sm text-[#555555] sm:text-base">
              Review your selected items and proceed to checkout.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content with Bottom Light Green Gradient Waves */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className="h-44 w-full sm:h-56 lg:h-64"
          >
            <defs>
              <linearGradient id="cartBotGreenWave" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D7F7C4" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#EAF8DD" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#C8F2B0" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path
              d="M0,120 C240,35 460,185 740,130 C990,82 1210,25 1440,95 L1440,260 L0,260 Z"
              fill="url(#cartBotGreenWave)"
            />
            <path
              d="M0,185 C310,130 580,220 920,160 C1150,120 1310,165 1440,140 L1440,260 L0,260 Z"
              fill="#B8E59D"
              fillOpacity="0.28"
            />
          </svg>
        </div>

      <main className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-9 lg:py-10">
        {/* Undo Toast / Banner if item removed */}
        {removedUndo && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4C9DF] bg-white px-4 py-3 text-sm shadow-sm">
            <span className="text-[#171717]">
              Removed <span className="font-bold">{removedUndo.name}</span> from your
              cart.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleUndoRemove}
                className="font-bold text-[#EC168C] hover:underline"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={() => setRemovedUndo(null)}
                aria-label="Dismiss message"
                className="text-[#777777] hover:text-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="mx-auto my-8 flex max-w-lg flex-col items-center rounded-[26px] border border-[#F3E6EC] bg-white px-6 py-14 text-center shadow-[0_8px_25px_rgba(236,22,140,0.06)]">
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#FCE5F0] text-[#EC168C]">
              <ShoppingBag className="h-11 w-11" strokeWidth={1.8} />
              <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18] shadow-sm">
                <LeafIcon className="h-4 w-4" />
              </span>
            </div>

            <h2 className="mt-6 text-2xl font-extrabold text-[#171717]">
              Your Cart is Empty!
            </h2>
            <p className="mt-2 text-sm text-[#777777] sm:text-base">
              Discover your favourite skincare essentials.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#EC168C] px-8 text-sm font-bold text-white shadow-[0_8px_20px_rgba(236,22,140,0.28)] transition hover:-translate-y-0.5 hover:bg-[#d8127f]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        ) : (
          /* Two-Column Cart Layout: 65% Cart Items + 35% Order Summary */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[65fr_35fr] lg:items-start">
            {/* LEFT: Cart Items Section */}
            <section
              aria-labelledby="cart-items-heading"
              className="rounded-[26px] border border-[#F3E6EC] bg-white p-4 shadow-[0_8px_25px_rgba(236,22,140,0.06)] sm:p-5"
            >
              {/* Cart Items Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart
                    className="h-6 w-6 text-[#EC168C] sm:h-7 sm:w-7"
                    strokeWidth={2.1}
                  />
                  <h2
                    id="cart-items-heading"
                    className="text-xl font-extrabold text-[#171717] sm:text-[27px]"
                  >
                    Cart Items ({totalQuantityAll})
                  </h2>
                </div>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#EC168C] transition hover:underline"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2.1} />
                    <span>Clear Cart</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-full bg-[#FFF5FA] px-3 py-1 text-xs">
                    <span className="font-semibold text-[#171717]">Clear all?</span>
                    <button
                      type="button"
                      onClick={handleClearCart}
                      className="font-bold text-[#EC168C] hover:underline"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="font-semibold text-[#777777] hover:text-[#171717]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Cart Item Cards */}
              <div className="space-y-3">
                {enrichedItems.map((item) => {
                  const isSelected = selectedIds.includes(String(item.productId));
                  const itemLineTotal = Number(item.price) * Number(item.quantity);
                  const atMaxStock =
                    item.stock > 0 && Number(item.quantity) >= Number(item.stock);
                  const hasRating = item.rating > 0 || item.reviewCount > 0;

                  return (
                    <article
                      key={item.productId}
                      className={`relative flex items-center gap-3 rounded-[22px] border p-3 transition sm:min-h-[155px] sm:gap-[18px] ${
                        isSelected
                          ? "border-[#EAEAEA] bg-white"
                          : "border-[#F3EBF0] bg-[#FFFAFC] opacity-75"
                      }`}
                    >
                      {/* Mobile Top-Right Delete Button inside card */}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#FCE5F0] hover:text-[#EC168C] sm:hidden"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                      </button>
                      {/* Selection Checkbox */}
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isSelected}
                        aria-label={`Select ${item.name}`}
                        onClick={() => toggleSelectItem(item.productId)}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isSelected
                            ? "border-[#EC168C] bg-[#EC168C] text-white"
                            : "border-[#CCCCCC] bg-white"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>

                      {/* Product Image (full-bleed cover fit, zero inner padding/letterbox) */}
                      <Link
                        href={`/products/${item.slug || item.productId}`}
                        className="relative flex h-[104px] w-[112px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-[#FCEBF3] p-0 sm:h-[140px] sm:w-[160px]"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 112px, 160px"
                            className="block h-full w-full object-cover object-center"
                          />
                        ) : (
                          <LeafIcon className="h-9 w-9 text-[#EC168C]/35" />
                        )}
                      </Link>

                      {/* Middle Info + Mobile/Desktop Responsive Controls */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-4">
                        {/* Product Details */}
                        <div className="min-w-0 flex-1 pr-7 sm:pr-0">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug || item.productId}`}
                              className="min-w-0"
                            >
                              <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-[#171717] transition-colors hover:text-[#EC168C] sm:text-[19px]">
                                {item.name}
                              </h3>
                            </Link>

                            {/* Discount pill aligned right of title on desktop */}
                            {item.hasDiscount && item.discountPercent > 0 && (
                              <span className="hidden shrink-0 rounded-full bg-[#FCE5F0] px-3 py-1 text-xs font-extrabold text-[#EC168C] sm:inline-flex">
                                {item.discountPercent}% OFF
                              </span>
                            )}
                          </div>

                          {item.unit && (
                            <p className="mt-0.5 text-xs text-[#777777] sm:text-sm">
                              {item.unit}
                            </p>
                          )}

                          {/* Rating Row (real backend data when available) */}
                          <div className="mt-1 flex items-center gap-1.5">
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                                    hasRating && idx < Math.round(item.rating)
                                      ? "fill-[#F4B400] text-[#F4B400]"
                                      : "fill-transparent text-[#D6D6D6]"
                                  }`}
                                  strokeWidth={1.8}
                                />
                              ))}
                            </div>
                            {hasRating ? (
                              <span className="text-[11px] font-medium text-[#555555] sm:text-xs">
                                {item.rating > 0 ? item.rating.toFixed(1) : ""}{" "}
                                {item.reviewCount > 0
                                  ? `(${item.reviewCount.toLocaleString("en-IN")} Reviews)`
                                  : ""}
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#888888]">
                                In stock
                              </span>
                            )}
                          </div>

                          {/* Price Row */}
                          <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                            <span className="text-lg font-extrabold leading-none tabular-nums text-[#249E18] sm:text-2xl">
                              ₹{item.price.toLocaleString("en-IN")}
                            </span>
                            {item.hasDiscount && (
                              <span className="text-xs text-[#777777] line-through tabular-nums sm:text-[17px]">
                                ₹{item.compareAtPrice.toLocaleString("en-IN")}
                              </span>
                            )}
                            {item.hasDiscount && item.discountPercent > 0 && (
                              <span className="inline-flex rounded-full bg-[#FCE5F0] px-2 py-0.5 text-[10px] font-extrabold text-[#EC168C] sm:hidden">
                                {item.discountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right Controls: Quantity Selector + Item Total + Remove */}
                        <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:gap-5">
                          {/* Quantity Selector Pill */}
                          <div className="inline-flex h-9 items-center rounded-full border border-[#E2E2E2] bg-white px-1 sm:h-[48px] sm:px-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  Math.max(1, item.quantity - 1)
                                )
                              }
                              disabled={item.quantity <= 1}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#FCE5F0] hover:text-[#EC168C] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                            >
                              <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
                            </button>

                            <span className="min-w-[24px] text-center text-sm font-bold tabular-nums text-[#171717] sm:min-w-[30px] sm:text-base">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1)
                              }
                              disabled={atMaxStock}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#FCE5F0] hover:text-[#EC168C] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                            >
                              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
                            </button>
                          </div>

                          {/* Item Total + Trash */}
                          <div className="flex items-center gap-2.5 sm:gap-4">
                            <span className="text-base font-extrabold tabular-nums text-[#EC168C] sm:min-w-[68px] sm:text-right sm:text-2xl">
                              ₹{itemLineTotal.toLocaleString("en-IN")}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item)}
                              aria-label={`Remove ${item.name}`}
                              className="hidden h-8 w-8 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#FCE5F0] hover:text-[#EC168C] sm:flex"
                            >
                              <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.9} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* RIGHT: Sticky Order Summary */}
            <aside
              aria-labelledby="cart-summary-heading"
              className="rounded-[26px] border border-[#F3E6EC] bg-white p-5 shadow-[0_8px_25px_rgba(236,22,140,0.06)] sm:p-6 lg:sticky lg:top-[100px]"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  className="h-6 w-6 text-[#EC168C] sm:h-7 sm:w-7"
                  strokeWidth={2.1}
                />
                <h2
                  id="cart-summary-heading"
                  className="text-xl font-extrabold text-[#171717] sm:text-[27px]"
                >
                  Order Summary
                </h2>
              </div>

              {/* Price Breakdown */}
              <div className="mt-5 space-y-3 border-b border-[#F3EBF0] pb-4 text-base sm:text-[18px]">
                <div className="flex items-center justify-between text-[#171717]">
                  <span>
                    Subtotal ({selectedCount}{" "}
                    {selectedCount === 1 ? "item" : "items"})
                  </span>
                  <span className="font-bold tabular-nums">
                    ₹
                    {(productSavings > 0
                      ? selectedMrpTotal
                      : selectedSubtotal
                    ).toLocaleString("en-IN")}
                  </span>
                </div>

                {productSavings > 0 && (
                  <div className="flex items-center justify-between text-[#171717]">
                    <span>Discount</span>
                    <span className="font-bold tabular-nums text-[#249E18]">
                      -₹{productSavings.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[#171717]">
                  <span>Delivery Charges</span>
                  {selectedSubtotal === 0 ? (
                    <span className="font-semibold text-[#777777]">₹0</span>
                  ) : deliveryCharge === 0 ? (
                    <span className="font-bold text-[#249E18]">Free</span>
                  ) : (
                    <span className="font-bold tabular-nums">
                      ₹{deliveryCharge.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>

              {/* Total Amount Pill Box */}
              <div className="mt-4 flex items-center justify-between rounded-[18px] bg-[#FCE8F1] px-4 py-3.5 sm:p-[15px]">
                <span className="text-base font-bold text-[#202020] sm:text-[18px]">
                  Total Amount
                </span>
                <span className="text-xl font-bold tabular-nums text-[#168B20] sm:text-[22px]">
                  ₹{finalTotal.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Coupon Section */}
              <form onSubmit={handleApplyCoupon} className="mt-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-[50px] w-11 shrink-0 items-center justify-center text-[#EC168C]">
                    <Ticket className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      if (couponMessage.status !== "idle") {
                        setCouponMessage({ status: "idle", text: "" });
                      }
                    }}
                    placeholder="Enter coupon code"
                    aria-label="Coupon code"
                    className="h-[50px] min-w-0 flex-1 rounded-full border border-[#E5E5E5] bg-white px-4 text-sm text-[#171717] outline-none focus-visible:!outline-none placeholder:text-[#999999] focus:border-[#EC168C]"
                  />
                  <button
                    type="submit"
                    className="h-[50px] shrink-0 rounded-full bg-[#EAF8DD] px-6 text-sm font-bold text-[#249E18] transition hover:bg-[#dbf3c6]"
                  >
                    Apply
                  </button>
                </div>

                {couponMessage.text && (
                  <p
                    className={`mt-2 pl-2 text-xs font-medium ${
                      couponMessage.status === "error"
                        ? "text-[#EC168C]"
                        : "text-[#249E18]"
                    }`}
                  >
                    {couponMessage.text}
                  </p>
                )}
              </form>

              {/* Action Buttons */}
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  disabled={selectedItems.length === 0}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#4CAF50] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(22,139,32,0.24)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#168B20] hover:shadow-[0_10px_24px_rgba(22,139,32,0.32)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:h-[56px] sm:text-[16px]"
                >
                  <LockKeyhole className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </button>

                <Link
                  href="/products"
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#168B20] bg-white px-6 text-[15px] font-semibold text-[#168B20] transition hover:bg-[#EAF8DD]/60 sm:h-[54px] sm:text-[16px]"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  <span>Continue Shopping</span>
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>
      </div>

      <Footer settings={settings} />
    </div>
  );
}
