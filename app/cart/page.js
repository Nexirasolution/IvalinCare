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
    <div className="min-h-screen bg-[#F8F9FB] text-[#171923]">
      <Navbar settings={settings} />

      {/* Page Header */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          <div>
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-medium text-[#62666D] sm:text-sm"
            >
              <Link href="/" className="text-[#62666D] transition hover:text-[#4CAF50]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
              <span className="font-semibold text-[#171923]">Your Cart</span>
            </nav>

            <h1 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-tight text-[#171923] sm:text-[34px] lg:text-[36px]">
              Your Cart
            </h1>

            <p className="mt-1.5 text-sm text-[#62666D] sm:text-base">
              Review your selected items and proceed to checkout.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="bg-[#F8F9FB]">

      <main className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-9 lg:py-10">
        {/* Undo Toast / Banner if item removed */}
        {removedUndo && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B8E59D] bg-white px-4 py-3 text-sm shadow-sm">
            <span className="text-[#171717]">
              Removed <span className="font-bold">{removedUndo.name}</span> from your
              cart.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleUndoRemove}
                className="font-bold text-[#43AE55] hover:underline"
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
          <div className="mx-auto my-8 flex max-w-lg flex-col items-center rounded-[26px] border border-[#E5E7EB] bg-white px-6 py-14 text-center shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18]">
              <ShoppingBag className="h-11 w-11" strokeWidth={1.8} />
              <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#43AE55] text-white shadow-sm">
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
              className="mt-7 inline-flex h-[54px] items-center justify-center gap-2 rounded-[12px] border border-[#43AE55] bg-[#43AE55] px-8 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48]"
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
              className="rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-5"
            >
              {/* Cart Items Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart
                    className="h-6 w-6 text-[#43AE55] sm:h-7 sm:w-7"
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
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#62666D] transition hover:text-[#DC2626] hover:underline"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2.1} />
                    <span>Clear Cart</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-full bg-[#F3F4F6] px-3 py-1 text-xs">
                    <span className="font-semibold text-[#171717]">Clear all?</span>
                    <button
                      type="button"
                      onClick={handleClearCart}
                      className="font-bold text-[#DC2626] hover:underline"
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

                  return (
                    <article
                      key={item.productId}
                      className={`relative flex items-center gap-3 rounded-[22px] border p-3 transition sm:min-h-[155px] sm:gap-[18px] ${
                        isSelected
                          ? "border-[#EAEAEA] bg-white"
                          : "border-[#E5E7EB] bg-[#F8F9FB] opacity-75"
                      }`}
                    >
                      {/* Mobile Top-Right Delete Button inside card */}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#FEE2E2] hover:text-[#DC2626] sm:hidden"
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
                            ? "border-[#43AE55] bg-[#43AE55] text-white"
                            : "border-[#CCCCCC] bg-white"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>

                      {/* Product Image (full-bleed cover fit, zero inner padding/letterbox) */}
                      <Link
                        href={`/products/${item.slug || item.productId}`}
                        className="relative flex h-[104px] w-[112px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-[#F8F9FB] p-0 sm:h-[140px] sm:w-[160px]"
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
                          <LeafIcon className="h-9 w-9 text-[#43AE55]/35" />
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
                              <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-[#171717] transition-colors hover:text-[#43AE55] sm:text-[19px]">
                                {item.name}
                              </h3>
                            </Link>

                            {/* Discount pill aligned right of title on desktop */}
                            {item.hasDiscount && item.discountPercent > 0 && (
                              <span className="hidden shrink-0 rounded-full bg-[#EAF8DD] px-3 py-1 text-xs font-extrabold text-[#249E18] sm:inline-flex">
                                {item.discountPercent}% OFF
                              </span>
                            )}
                          </div>

                          {item.unit && (
                            <p className="mt-0.5 text-xs text-[#777777] sm:text-sm">
                              {item.unit}
                            </p>
                          )}

                          {/* Stock Status */}
                          <p
                            className={`mt-1 text-[11px] font-medium sm:text-xs ${
                              Number(item.stock) > 0
                                ? "text-[#249E18]"
                                : "text-[#DC2626]"
                            }`}
                          >
                            {Number(item.stock) > 0 ? "In stock" : "Out of stock"}
                          </p>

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
                              <span className="inline-flex rounded-full bg-[#EAF8DD] px-2 py-0.5 text-[10px] font-extrabold text-[#249E18] sm:hidden">
                                {item.discountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right Controls: Quantity Selector + Item Total + Remove */}
                        <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:gap-5">
                          {/* Quantity Selector */}
                          <div className="inline-flex h-9 items-center rounded-[12px] border border-[#E5E5E5] bg-white px-1 sm:h-[48px] sm:px-2">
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
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#EAF8DD] hover:text-[#43AE55] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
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
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#EAF8DD] hover:text-[#43AE55] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                            >
                              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
                            </button>
                          </div>

                          {/* Item Total + Trash */}
                          <div className="flex items-center gap-2.5 sm:gap-4">
                            <span className="text-base font-extrabold tabular-nums text-[#249E18] sm:min-w-[68px] sm:text-right sm:text-2xl">
                              ₹{itemLineTotal.toLocaleString("en-IN")}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item)}
                              aria-label={`Remove ${item.name}`}
                              className="hidden h-8 w-8 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#FEE2E2] hover:text-[#DC2626] sm:flex"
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
              className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-6 lg:sticky lg:top-[100px]"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  className="h-6 w-6 text-[#43AE55] sm:h-7 sm:w-7"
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
              <div className="mt-5 space-y-3 border-b border-[#E5E7EB] pb-4 text-base sm:text-[18px]">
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
              <div className="mt-4 flex items-center justify-between rounded-[18px] bg-[#EAF8DD] px-4 py-3.5 sm:p-[15px]">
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
                  <span className="flex h-[50px] w-11 shrink-0 items-center justify-center text-[#43AE55]">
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
                    className="h-[48px] min-w-0 flex-1 rounded-[12px] border border-[#E5E5E5] bg-white px-4 py-3 text-sm text-[#171717] outline-none focus-visible:!outline-none placeholder:text-[#A3A3A3] transition focus:border-[#43AE55] focus:ring-2 focus:ring-[#43AE55]/15"
                  />
                  <button
                    type="submit"
                    className="h-[48px] shrink-0 rounded-[12px] border border-[#43AE55] bg-white px-6 text-sm font-semibold text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white"
                  >
                    Apply
                  </button>
                </div>

                {couponMessage.text && (
                  <p
                    className={`mt-2 pl-2 text-xs font-medium ${
                      couponMessage.status === "error"
                        ? "text-[#DC2626]"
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
                  className="flex h-[54px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#43AE55] bg-[#43AE55] px-6 text-[16px] font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48] disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:bg-[#D1D5DB]"
                >
                  <LockKeyhole className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </button>

                <Link
                  href="/products"
                  className="flex h-[54px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#43AE55] bg-white px-6 text-[16px] font-semibold text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white"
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
