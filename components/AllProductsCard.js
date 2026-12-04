"use client";

import Image from "next/image";
import Link from "next/link";
import { LeafIcon } from "./Icons";
import { Crown, Heart, ShoppingCart, Sparkles, Star, Zap } from "lucide-react";

export function getDiscountPercent(product) {
  const price = Number(product?.price || 0);
  const compare = Number(product?.compareAtPrice || 0);
  if (compare > price && compare > 0) {
    return Math.round(((compare - price) / compare) * 100);
  }
  return 0;
}

export function getProductRating(product) {
  const rating = Number(product?.rating ?? product?.averageRating ?? 0);
  const reviewCount = Number(product?.reviewCount ?? product?.numReviews ?? 0);
  return {
    rating: Number.isFinite(rating) ? rating : 0,
    reviewCount: Number.isFinite(reviewCount) ? reviewCount : 0,
  };
}

export function getProductBadge(product) {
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

export function StarRatingRow({ product, compact = false }) {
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
              className={`${compact ? "h-3 w-3" : "h-3.5 w-3.5"} ${
                filled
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

export default function AllProductsCard({
  product,
  index = 0,
  isWishlisted = false,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  className = "",
}) {
  const isGreen = index % 2 === 0;
  const media = product?.media?.[0] || product?.images?.[0];
  const imageUrl = media?.url;
  const mediaType = media?.type || media?.mediaType || "image";
  const outOfStock = Number(product?.stock) <= 0;
  const discountPercent = getDiscountPercent(product);
  const hasDiscount = discountPercent > 0;
  const badge = getProductBadge(product);

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-[20px] border-[1.5px] transition-all duration-300 hover:-translate-y-1 ${
        isGreen
          ? "border-[#B8E59D] bg-gradient-to-b from-[#F7FDF2] via-[#EAF8DD] to-[#DEF4CB] shadow-[0_8px_22px_rgba(36,168,23,0.10)] hover:shadow-[0_14px_30px_rgba(36,168,23,0.18)]"
          : "border-[#F18ABC] bg-gradient-to-b from-[#FFF6FA] via-[#FCE4F0] to-[#FAD8EA] shadow-[0_8px_22px_rgba(236,22,140,0.10)] hover:shadow-[0_14px_30px_rgba(236,22,140,0.18)]"
      } ${className}`}
    >
      {/* Top 60% Full-Bleed Cover Image Container */}
      <div
        className={`relative h-[145px] w-full overflow-hidden sm:h-[175px] ${
          isGreen ? "bg-[#EAF8DD]" : "bg-[#FCE4F0]"
        }`}
      >
        {badge && (
          <span
            className={`absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm sm:text-[11px] ${badge.bgClass}`}
          >
            {badge.Icon && <badge.Icon className="h-3 w-3 fill-current" />}
            <span>{badge.label}</span>
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleWishlist?.(product._id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-sm transition hover:scale-105 hover:bg-[#FCE5F0]"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? "fill-[#EC168C] text-[#EC168C]" : "text-[#171717]"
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
                sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 22vw"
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
      <div className="flex flex-1 flex-col justify-between px-2.5 pb-2.5 pt-2 sm:px-3 sm:pb-3 sm:pt-2.5">
        <div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="line-clamp-1 text-[13px] font-bold leading-tight text-[#171717] transition-colors hover:text-[#EC168C] sm:text-[15px]">
              {product.name}
            </h3>
          </Link>

          <StarRatingRow product={product} compact />

          {/* Price Row */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[16px] font-extrabold leading-none tabular-nums text-[#249E18] sm:text-[19px]">
              ₹{product.price}
            </span>
            {hasDiscount && (
              <span className="text-[11px] font-medium tabular-nums text-[#777777] line-through sm:text-[13px]">
                ₹{product.compareAtPrice}
              </span>
            )}
            {hasDiscount && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold sm:text-[11px] ${
                  isGreen
                    ? "bg-[#FCE5F0] text-[#EC168C]"
                    : "bg-white/90 text-[#D90B70]"
                }`}
              >
                {discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Two Equal-Width Action Buttons */}
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            disabled={outOfStock}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-full border-[1.5px] border-[#249E18] bg-white px-2 text-[11px] font-bold text-[#249E18] transition hover:bg-[#EAF8E1] disabled:cursor-not-allowed disabled:border-[#CCCCCC] disabled:text-[#999999] sm:h-9 sm:text-xs"
          >
            <ShoppingCart className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />
            <span className="hidden truncate sm:inline">Add to Cart</span>
          </button>
          <button
            type="button"
            onClick={() => onBuyNow?.(product)}
            disabled={outOfStock}
            aria-label={`Buy ${product.name} now`}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-full bg-[#249E18] px-2 text-[11px] font-bold text-white transition hover:bg-[#1e8614] disabled:cursor-not-allowed disabled:bg-[#CCCCCC] sm:h-9 sm:text-xs"
          >
            <Zap className="h-4 w-4 shrink-0 fill-current sm:h-3.5 sm:w-3.5" />
            <span className="hidden truncate sm:inline">Buy Now</span>
          </button>
        </div>
      </div>
    </article>
  );
}
