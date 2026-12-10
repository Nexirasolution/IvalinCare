"use client";

import Image from "next/image";
import Link from "next/link";
import { LeafIcon } from "./Icons";
import { Heart, ShoppingCart } from "lucide-react";

export function getProductBadgeInfo(product) {
  if (Number(product?.stock) <= 0) {
    return { label: "Out of Stock", bgClass: "bg-[#171717]" };
  }
  if (product?.brand && String(product.brand).trim()) {
    return { label: String(product.brand).trim(), bgClass: "bg-[#FF9800]" };
  }
  const tags = Array.isArray(product?.tags) ? product.tags : [];
  if (tags.some((t) => /trending/i.test(String(t)))) {
    return { label: "Trending", bgClass: "bg-[#FF9800]" };
  }
  if (
    product?.isFeatured ||
    tags.some((t) => /bestseller|best\s*seller/i.test(String(t)))
  ) {
    return { label: "Bestseller", bgClass: "bg-[#FF9800]" };
  }
  if (tags.some((t) => /^new$/i.test(String(t).trim()))) {
    return { label: "New", bgClass: "bg-[#4CAF50]" };
  }
  return null;
}

export default function HomepageProductCard({
  product,
  index = 0,
  isWishlisted = false,
  onToggleWishlist,
  onAddToCart,
  variant = "carousel",
  className = "",
}) {
  const media = product?.media?.[0] || product?.images?.[0];
  const imageUrl = media?.url;
  const mediaType = media?.type || media?.mediaType || "image";
  const outOfStock = Number(product?.stock) <= 0;
  const price = Number(product?.price || 0);
  const compareAtPrice = Number(product?.compareAtPrice || 0);
  const hasDiscount = compareAtPrice > price && compareAtPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;
  const badge = getProductBadgeInfo(product);
  const descriptionText = product?.shortDescription || product?.description || "";

  const isGrid = variant === "grid";

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-[14px] border border-[#E8E9EB] bg-white shadow-[0_6px_18px_rgba(0,0,0,0.04)] transition-all duration-[250ms] ease-out hover:-translate-y-[3px] hover:border-[#4CAF50]/60 hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] ${
        isGrid
          ? "h-full w-full"
          : "h-auto w-full shrink-0 snap-start md:h-[450px] lg:h-[470px] min-[1440px]:h-[495px]"
      } ${className}`}
    >
      {/* Top Product Image Area */}
      <div
        className={`relative flex w-full shrink-0 items-center justify-center bg-white ${
          isGrid
            ? "aspect-square p-2.5 sm:p-3.5"
            : "h-[220px] p-[12px] min-[376px]:h-[260px] md:h-[245px] lg:h-[260px] min-[1440px]:h-[285px]"
        }`}
      >
        {badge && (
          <span
            className={`absolute z-10 rounded-[8px] font-bold leading-none text-white ${
              badge.bgClass
            } ${
              isGrid
                ? "left-2.5 top-2.5 px-2.5 py-1 text-[11px] sm:left-[14px] sm:top-[14px] sm:px-[11px] sm:py-[6px] sm:text-[13px]"
                : "left-[18px] top-[17px] px-[11px] py-[6px] text-[13px] lg:text-[14px]"
            }`}
          >
            {badge.label}
          </span>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="relative block h-full w-full overflow-hidden rounded-[8px]"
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
                className="h-full w-full object-contain object-center"
              />
            ) : (
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                sizes={
                  isGrid
                    ? "(max-width: 767px) 46vw, 24vw"
                    : "(max-width: 767px) 92vw, (max-width: 1023px) 46vw, (max-width: 1439px) 31vw, 24vw"
                }
                priority={index < 4}
                className="object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
            )
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <LeafIcon className="h-12 w-12 text-[#43AE55]/30" />
            </div>
          )}
        </Link>
      </div>

      {/* Product Information */}
      <div
        className={`flex-1 ${
          isGrid ? "px-3 sm:px-[18px]" : "px-[14px] min-[376px]:px-[18px]"
        }`}
      >
        <Link href={`/products/${product.slug}`}>
          <h3
            className={`line-clamp-1 font-semibold leading-[1.3] text-[#171717] transition-colors duration-200 group-hover:text-[#4CAF50] ${
              isGrid
                ? "mb-1.5 text-[15px] sm:mb-2 sm:text-[18px] lg:text-[20px]"
                : "mb-[9px] text-[17px] min-[376px]:text-[19px] md:text-[20px] min-[1440px]:text-[22px]"
            }`}
          >
            {product.name}
          </h3>
        </Link>

        {descriptionText && (
          <p
            className={`line-clamp-2 overflow-hidden text-ellipsis font-normal leading-[1.45] text-[#737373] ${
              isGrid
                ? "mb-3 text-[12px] sm:mb-4 sm:text-[15px]"
                : "mb-[18px] text-[14px] min-[376px]:text-[15px] lg:text-[16px] min-[1440px]:text-[17px]"
            }`}
          >
            {descriptionText}
          </p>
        )}
      </div>

      {/* Bottom Price & Action Buttons */}
      <div
        className={`mt-auto flex items-center justify-between gap-2 border-t border-[#ECEDEF] ${
          isGrid
            ? "mx-3 py-2.5 sm:mx-[18px] sm:py-[14px]"
            : "mx-[14px] py-[14px] min-[376px]:mx-[18px]"
        }`}
      >
        <div className="flex flex-wrap items-baseline gap-[6px]">
          <span
            className={`font-bold leading-none tabular-nums text-[#249E18] ${
              isGrid
                ? "text-[16px] sm:text-[20px] lg:text-[22px]"
                : "text-[20px] min-[376px]:text-[21px] min-[1440px]:text-[22px]"
            }`}
          >
            ₹{price.toLocaleString("en-IN")}
          </span>
          {hasDiscount && (
            <span
              className={`font-normal tabular-nums text-[#777777] line-through ${
                isGrid ? "text-[12px] sm:text-[14px]" : "text-[14px] min-[1440px]:text-[16px]"
              }`}
            >
              ₹{compareAtPrice.toLocaleString("en-IN")}
            </span>
          )}
          {hasDiscount && discountPercent > 0 && (
            <span className="rounded-full bg-[#EAF8DD] px-2 py-0.5 text-[10px] font-bold text-[#249E18] sm:text-[11px]">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        <div
          className={`flex shrink-0 items-center ${
            isGrid ? "gap-1.5 sm:gap-[10px]" : "gap-[10px]"
          }`}
        >
          <button
            type="button"
            onClick={() => onToggleWishlist?.(product._id)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className={`flex items-center justify-center rounded-full border transition-colors duration-200 ${
              isWishlisted
                ? "border-[#4CAF50]/45 bg-[#EAF8DD] text-[#249E18]"
                : "border-[#E5E7EB] bg-[#F3F4F6] text-[#171923] hover:border-[#4CAF50]/50 hover:bg-[#EAF8DD] hover:text-[#249E18]"
            } ${
              isGrid
                ? "h-[36px] w-[36px] sm:h-[44px] sm:w-[44px] lg:h-[46px] lg:w-[46px]"
                : "h-[42px] w-[42px] min-[376px]:h-[44px] min-[376px]:w-[44px] md:h-[48px] md:w-[48px]"
            }`}
          >
            <Heart
              className={`${
                isGrid
                  ? "h-[16px] w-[16px] sm:h-[20px] sm:w-[20px]"
                  : "h-[19px] w-[19px] md:h-[21px] md:w-[21px]"
              } ${
                isWishlisted
                  ? "fill-[#249E18] text-[#249E18]"
                  : "text-[#171923]"
              }`}
              strokeWidth={1.9}
            />
          </button>

          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            disabled={outOfStock}
            aria-label={`Add ${product.name} to cart`}
            className={`flex items-center justify-center rounded-full bg-[#40AD63] text-white transition-colors duration-200 hover:bg-[#359454] disabled:cursor-not-allowed disabled:bg-[#D1D5DB] ${
              isGrid
                ? "h-[36px] w-[36px] sm:h-[44px] sm:w-[44px] lg:h-[46px] lg:w-[46px]"
                : "h-[42px] w-[42px] min-[376px]:h-[44px] min-[376px]:w-[44px] md:h-[48px] md:w-[48px]"
            }`}
          >
            <ShoppingCart
              className={
                isGrid
                  ? "h-[16px] w-[16px] sm:h-[20px] sm:w-[20px]"
                  : "h-[19px] w-[19px] md:h-[21px] md:w-[21px]"
              }
              strokeWidth={2}
            />
          </button>
        </div>
      </div>
    </article>
  );
}
