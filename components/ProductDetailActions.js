"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  Minus,
  Plus,
  ShoppingCart,
  Zap,
  Truck,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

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

  const activeVariant = variants[selectedVariantIdx] || null;

  const activePrice = Number(activeVariant?.price ?? product?.price ?? 0);
  const activeCompareAt = Number(
    activeVariant?.compareAtPrice ?? product?.compareAtPrice ?? 0
  );
  const activeStock = Number(activeVariant?.stock ?? product?.stock ?? 0);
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
    if (activeStock > 0 && qty > activeStock) {
      setQty(activeStock);
    }
  }, [activeStock, qty]);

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
      <div className="flex flex-wrap items-baseline gap-3 sm:gap-4">
        <span className="text-[26px] font-bold leading-none tabular-nums text-[#249E18] sm:text-[30px] lg:text-[32px]">
          ₹{activePrice.toLocaleString("en-IN")}
        </span>

        {hasDiscount && (
          <span className="text-[16px] font-normal tabular-nums text-[#777777] line-through sm:text-[18px]">
            ₹{activeCompareAt.toLocaleString("en-IN")}
          </span>
        )}

        {hasDiscount && discountPercent > 0 && (
          <span className="inline-flex items-center rounded-[8px] bg-[#FCE5F0] px-3 py-1 text-xs font-bold text-[#EC168C] sm:text-[13px]">
            {discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Size / Variant Selector */}
      {(variants.length > 0 || activeUnit) && (
        <div>
          <p className="mb-2 text-sm font-semibold text-[#171717] sm:text-base">
            Size:
          </p>
          <div className="flex flex-wrap gap-2.5">
            {variants.length > 0 ? (
              variants.map((variant, idx) => {
                const label =
                  variant.label ||
                  variant.size ||
                  variant.name ||
                  `Option ${idx + 1}`;
                const isActive = idx === selectedVariantIdx;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    aria-pressed={isActive}
                    className={`h-11 min-w-[82px] rounded-[12px] px-4 text-sm transition sm:h-12 sm:min-w-[106px] sm:px-5 sm:text-[15px] ${
                      isActive
                        ? "border-[1.5px] border-[#43AE55] bg-[#EAF8DD]/65 font-semibold text-[#43AE55]"
                        : "border border-[#EAEAEA] bg-white font-medium text-[#171717] hover:border-[#43AE55]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })
            ) : (
              <span className="inline-flex h-11 min-w-[82px] items-center justify-center rounded-[12px] border-[1.5px] border-[#43AE55] bg-[#EAF8DD]/65 px-4 text-sm font-semibold text-[#43AE55] sm:h-12 sm:min-w-[106px] sm:px-5 sm:text-[15px]">
                {activeUnit}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm font-semibold text-[#171717] sm:text-base">
          Quantity:
        </span>
        <div className="inline-flex h-11 w-[150px] items-center justify-between rounded-[12px] border border-[#E5E5E5] bg-white px-2">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || outOfStock}
            aria-label="Decrease quantity"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#171717] transition hover:bg-[#FCE7F1] hover:text-[#EC168C] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <span className="text-base font-semibold tabular-nums text-[#171717]">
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
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#171717] transition hover:bg-[#FCE7F1] hover:text-[#EC168C] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Purchase Actions Row: 12px Corner Radius Matching 100ml Size Selector */}
      <div className="grid grid-cols-1 gap-3 pt-1 min-[360px]:grid-cols-2 sm:max-w-[460px] sm:gap-[16px]">
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="inline-flex h-[54px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border-[1.5px] border-[#43AE55] bg-white px-5 text-[16px] font-semibold text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:text-[#737373] disabled:hover:bg-white sm:h-[60px] sm:text-[17px]"
        >
          <ShoppingCart className="h-5 w-5 shrink-0" strokeWidth={2} />
          <span>{outOfStock ? "Out of Stock" : added ? "Added ✓" : "Add to Cart"}</span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="inline-flex h-[54px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border-[1.5px] border-[#43AE55] bg-[#43AE55] px-5 text-[16px] font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48] disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:bg-[#D1D5DB] sm:h-[60px] sm:text-[17px]"
        >
          <Zap className="h-5 w-5 shrink-0 fill-current" />
          <span>Buy Now</span>
        </button>
      </div>

      {/* Horizontal Trust Highlights */}
      <div className="grid grid-cols-1 gap-3 border-t border-[#F2E9EE] bg-white pt-5 sm:grid-cols-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EAF8DD] text-[#249E18]">
            <Truck className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#171717]">Free Delivery</p>
            <p className="text-[11px] text-[#737373]">On eligible orders</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#FCE7F1] text-[#EC168C]">
            <ShieldCheck className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#171717]">Genuine Products</p>
            <p className="text-[11px] text-[#737373]">Quality assured</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EAF8DD] text-[#249E18]">
            <RefreshCw className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#171717]">Easy Returns</p>
            <p className="text-[11px] text-[#737373]">As per return policy</p>
          </div>
        </div>
      </div>
    </div>
  );
}
