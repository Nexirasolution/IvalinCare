"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  Minus,
  Plus,
  Heart,
  ShoppingCart,
  Zap,
  Truck,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

export default function ProductDetailActions({ product }) {
  const { addItem } = useCart();
  const router = useRouter();

  const variants = useMemo(() => {
    if (Array.isArray(product?.variants) && product.variants.length > 0) {
      return product.variants;
    }
    return [];
  }, [product]);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const activeVariant = variants[selectedVariantIdx] || null;

  const activePrice = Number(
    activeVariant?.price ?? product?.price ?? 0
  );
  const activeCompareAt = Number(
    activeVariant?.compareAtPrice ?? product?.compareAtPrice ?? 0
  );
  const activeStock = Number(
    activeVariant?.stock ?? product?.stock ?? 0
  );
  const activeUnit =
    activeVariant?.label ||
    activeVariant?.size ||
    activeVariant?.name ||
    product?.unit ||
    "";

  const outOfStock = activeStock <= 0;
  const hasDiscount = activeCompareAt > activePrice && activeCompareAt > 0;
  const discountPercent = hasDiscount
    ? Math.round(((activeCompareAt - activePrice) / activeCompareAt) * 100)
    : 0;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setIsFav(parsed.includes(product._id));
        }
      }
    } catch {}
  }, [product._id]);

  // Clamp quantity if variant stock changes
  useEffect(() => {
    if (activeStock > 0 && qty > activeStock) {
      setQty(activeStock);
    }
  }, [activeStock, qty]);

  const toggleWishlist = useCallback(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      const list = Array.isArray(parsed) ? parsed : [];
      const exists = list.includes(product._id);
      const next = exists
        ? list.filter((id) => id !== product._id)
        : [...list, product._id];
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      setIsFav(!exists);
    } catch {
      setIsFav((v) => !v);
    }
  }, [product._id]);

  const cartPayload = useMemo(
    () => ({
      ...product,
      price: activePrice,
      compareAtPrice: activeCompareAt,
      stock: activeStock,
      unit: activeUnit || product.unit,
    }),
    [product, activePrice, activeCompareAt, activeStock, activeUnit]
  );

  function handleAdd() {
    if (outOfStock) return;
    addItem(cartPayload, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function handleBuyNow() {
    if (outOfStock) return;
    addItem(cartPayload, qty);
    router.push("/checkout");
  }

  return (
    <div className="space-y-5">
      {/* Price Row */}
      <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
        <span className="text-[24px] font-bold leading-none tabular-nums text-[#168B20] sm:text-[28px] lg:text-[32px]">
          ₹{activePrice.toLocaleString("en-IN")}
        </span>

        {hasDiscount && (
          <span className="text-base font-medium tabular-nums text-[#666666] line-through sm:text-[18px]">
            ₹{activeCompareAt.toLocaleString("en-IN")}
          </span>
        )}

        {hasDiscount && discountPercent > 0 && (
          <span className="inline-flex items-center rounded-full bg-[#FCE8F1] px-3.5 py-1 text-xs font-semibold text-[#EC168C] sm:text-[13px]">
            {discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Size / Variant Selector (from actual product data) */}
      {(variants.length > 0 || activeUnit) && (
        <div>
          <p className="mb-2.5 text-sm font-bold text-[#171717] sm:text-base">
            Size:
          </p>
          <div className="flex flex-wrap gap-3">
            {variants.length > 0 ? (
              variants.map((variant, idx) => {
                const label =
                  variant.label || variant.size || variant.name || `Option ${idx + 1}`;
                const isActive = idx === selectedVariantIdx;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    aria-pressed={isActive}
                    className={`h-12 min-w-[110px] rounded-full px-5 text-base transition sm:min-w-[120px] sm:text-[17px] ${
                      isActive
                        ? "border-2 border-[#249E18] bg-[#EAF8DD] font-extrabold text-[#249E18]"
                        : "border border-[#E5E5E5] bg-white font-semibold text-[#171717] hover:border-[#249E18]/60"
                    }`}
                  >
                    {label}
                  </button>
                );
              })
            ) : (
              <span className="inline-flex h-12 min-w-[120px] items-center justify-center rounded-full border-2 border-[#249E18] bg-[#EAF8DD] px-6 text-base font-extrabold text-[#249E18] sm:text-[17px]">
                {activeUnit}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm font-bold text-[#171717] sm:text-base">
          Quantity:
        </span>
        <div className="inline-flex h-12 w-[160px] items-center justify-between rounded-full border border-[#E5E5E5] bg-white px-2">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || outOfStock}
            aria-label="Decrease quantity"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#FCE5F0] hover:text-[#EC168C] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <span className="text-base font-bold tabular-nums text-[#171717]">
            {qty}
          </span>

          <button
            type="button"
            onClick={() =>
              setQty((q) =>
                activeStock > 0 ? Math.min(activeStock, q + 1) : q + 1
              )
            }
            disabled={outOfStock || (activeStock > 0 && qty >= activeStock)}
            aria-label="Increase quantity"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#FCE5F0] hover:text-[#EC168C] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Purchase Actions Row: Wishlist + Add to Cart + Buy Now */}
      <div className="flex flex-wrap items-center gap-3 pt-1 sm:gap-[14px]">
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={isFav ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isFav}
          className={`flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#EC168C] transition hover:scale-105 sm:h-[58px] sm:w-[58px] ${
            isFav ? "bg-[#FCE5F0] text-[#EC168C]" : "bg-white text-[#EC168C]"
          }`}
        >
          <Heart
            className={`h-6 w-6 ${isFav ? "fill-[#EC168C]" : ""}`}
            strokeWidth={2}
          />
        </button>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="inline-flex h-[54px] flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#249E18] bg-white px-5 text-base font-extrabold text-[#249E18] transition hover:bg-[#EAF8DD] disabled:cursor-not-allowed disabled:border-[#CCCCCC] disabled:text-[#999999] sm:h-[58px] sm:min-w-[195px] sm:flex-none sm:px-7 sm:text-[19px] lg:w-[220px]"
        >
          <ShoppingCart className="h-5 w-5 shrink-0" strokeWidth={2.2} />
          <span>{outOfStock ? "Out of Stock" : added ? "Added ✓" : "Add to Cart"}</span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="inline-flex h-[54px] flex-1 items-center justify-center gap-2 rounded-full bg-[#249E18] px-5 text-base font-extrabold text-white shadow-[0_10px_24px_rgba(36,158,24,0.26)] transition hover:-translate-y-0.5 hover:bg-[#1e8614] disabled:cursor-not-allowed disabled:bg-[#CCCCCC] disabled:shadow-none sm:h-[58px] sm:min-w-[195px] sm:flex-none sm:px-7 sm:text-[19px] lg:w-[220px]"
        >
          <Zap className="h-5 w-5 shrink-0 fill-current" />
          <span>Buy Now</span>
        </button>
      </div>

      {/* Minimal Horizontal Feature Highlights */}
      <div className="grid grid-cols-1 gap-3 border-t border-[#F2E9EE] pt-5 sm:grid-cols-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18]">
            <Truck className="h-4 w-4" strokeWidth={2.1} />
          </span>
          <div>
            <p className="text-xs font-bold text-[#171717]">Free Delivery</p>
            <p className="text-[11px] text-[#777777]">On eligible orders</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE5F0] text-[#EC168C]">
            <ShieldCheck className="h-4 w-4" strokeWidth={2.1} />
          </span>
          <div>
            <p className="text-xs font-bold text-[#171717]">Genuine Products</p>
            <p className="text-[11px] text-[#777777]">Quality assured</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18]">
            <RefreshCw className="h-4 w-4" strokeWidth={2.1} />
          </span>
          <div>
            <p className="text-xs font-bold text-[#171717]">Easy Returns</p>
            <p className="text-[11px] text-[#777777]">As per return policy</p>
          </div>
        </div>
      </div>
    </div>
  );
}
