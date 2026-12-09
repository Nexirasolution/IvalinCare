"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Check, Star } from "lucide-react";

function formatReviewDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CustomerReviewsSection({
  productSlug,
  reviews = [],
  averageRating = 0,
  totalReviews = 0,
  distribution = [],
  showAll = false,
}) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const rows =
    Array.isArray(distribution) && distribution.length === 5
      ? distribution
      : [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, percentage: 0 }));

  const displayedReviews = showAll ? reviews : reviews.slice(0, 3);

  return (
    <section
      ref={sectionRef}
      id="customer-reviews"
      aria-labelledby="customer-reviews-heading"
      className="relative w-full overflow-hidden bg-[#FFFFFF] px-[16px] py-[20px] sm:px-[5%] sm:py-[60px]"
    >
      {/* Subtle Pastel Pink & Pale Green Corner Waves matching Reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 600 220"
          fill="none"
          className="absolute -left-10 -top-6 w-[55%] max-w-[540px] opacity-80"
        >
          <path
            d="M0,0 L480,0 C380,68 270,38 180,108 C100,170 42,162 0,205 Z"
            fill="#FFF0F8"
          />
          <path
            d="M120,0 L420,0 C340,48 255,62 185,42 C145,30 130,14 120,0 Z"
            fill="#EFFBEA"
            fillOpacity="0.85"
          />
        </svg>

        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-20 w-full sm:h-28"
        >
          <path
            d="M0,105 C260,35 540,145 860,115 C1120,90 1300,38 1440,70 L1440,160 L0,160 Z"
            fill="#FFF0F8"
            fillOpacity="0.9"
          />
          <path
            d="M840,160 C1040,95 1230,52 1440,85 L1440,160 Z"
            fill="#EFFBEA"
            fillOpacity="0.85"
          />
        </svg>
      </div>

      {/* Main Container */}
      <div
        className={`relative z-10 mx-auto max-w-[1160px] transition-all duration-700 ease-out ${
          revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        {/* Centered Section Header */}
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-start justify-center gap-1.5">
            <h2
              id="customer-reviews-heading"
              className="font-display text-[30px] font-bold italic leading-[1.12] tracking-tight sm:text-[42px] lg:text-[48px]"
            >
              <span className="text-[#249B35]">Customer</span>{" "}
              <span className="text-[#EC168C]">Reviews</span>
            </h2>

            {/* Small Green Leaf positioned at Top Right of Title */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 32"
              fill="none"
              className="-mt-1 h-5 w-6 shrink-0 sm:-mt-1.5 sm:h-7 sm:w-8"
            >
              <defs>
                <linearGradient id="custRevTitleLeaf" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#249B35" />
                  <stop offset="100%" stopColor="#84E148" />
                </linearGradient>
              </defs>
              <path
                d="M4,28 C6,12 18,4 34,5 C28,20 17,26 4,28 Z"
                fill="url(#custRevTitleLeaf)"
              />
              <path
                d="M6,26 C15,18 23,12 31,7"
                stroke="#EFFBEA"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
            </svg>
          </div>

          <p className="mt-2 font-body text-[14px] text-[#777777] sm:text-[18px]">
            What our customers say about this product
          </p>
        </div>

        {/* Rating Overview: Three-Column Desktop Layout (30% | 42% | 28% spacer) */}
        <div className="mt-8 flex flex-col gap-6 lg:mt-10 lg:flex-row lg:items-center lg:gap-8">
          {/* Column 1 (30%): Overall Rating Card */}
          <div className="relative flex w-full items-center justify-center overflow-hidden rounded-[24px] bg-[#FFF2F9] px-6 py-6 text-center lg:w-[30%]">
            {/* Left Laurel Branch */}
            <svg
              aria-hidden="true"
              viewBox="0 0 46 80"
              fill="none"
              className="mr-3 h-14 w-9 shrink-0 text-[#249B35] sm:h-16 sm:w-10"
            >
              <path
                d="M36,72 C20,58 14,38 22,12"
                stroke="#6BBF47"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path d="M22,14 C14,18 12,24 19,27 C24,23 25,18 22,14 Z" fill="#6BBF47" />
              <path d="M18,28 C9,31 7,38 15,41 C20,37 21,32 18,28 Z" fill="#249B35" />
              <path d="M19,44 C10,48 9,55 18,57 C22,52 22,47 19,44 Z" fill="#6BBF47" />
              <path d="M25,58 C17,63 18,70 27,70 C29,65 28,60 25,58 Z" fill="#249B35" />
            </svg>

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2">
                <span className="font-body text-[36px] font-bold leading-none tabular-nums text-[#171717] sm:text-[42px]">
                  {totalReviews > 0 ? averageRating.toFixed(1) : "0.0"}
                </span>
                <Star
                  className="h-7 w-7 fill-[#F5A900] text-[#F5A900] sm:h-9 sm:w-9"
                  strokeWidth={1.6}
                />
              </div>
              <p className="mt-1.5 font-body text-[14px] font-medium text-[#777777]">
                ({totalReviews.toLocaleString("en-IN")}{" "}
                {totalReviews === 1 ? "Review" : "Reviews"})
              </p>
            </div>

            {/* Right Laurel Branch (mirrored) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 46 80"
              fill="none"
              className="ml-3 h-14 w-9 shrink-0 -scale-x-100 text-[#249B35] sm:h-16 sm:w-10"
            >
              <path
                d="M36,72 C20,58 14,38 22,12"
                stroke="#6BBF47"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path d="M22,14 C14,18 12,24 19,27 C24,23 25,18 22,14 Z" fill="#6BBF47" />
              <path d="M18,28 C9,31 7,38 15,41 C20,37 21,32 18,28 Z" fill="#249B35" />
              <path d="M19,44 C10,48 9,55 18,57 C22,52 22,47 19,44 Z" fill="#6BBF47" />
              <path d="M25,58 C17,63 18,70 27,70 C29,65 28,60 25,58 Z" fill="#249B35" />
            </svg>
          </div>

          {/* Column 2 (42%): Rating Distribution Bars */}
          <div className="w-full space-y-2.5 lg:w-[42%]">
            {rows.map((row) => (
              <div key={row.stars} className="flex items-center gap-3">
                <div className="flex w-8 shrink-0 items-center justify-end gap-1 font-body text-[14px] font-semibold text-[#171717]">
                  <span>{row.stars}</span>
                  <Star className="h-3.5 w-3.5 fill-[#F5A900] text-[#F5A900]" />
                </div>

                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#FFF0F8]">
                  <div
                    style={{
                      width: revealed ? `${row.percentage}%` : "0%",
                    }}
                    className="h-full rounded-full bg-[#249B35] transition-all duration-700 ease-out"
                  />
                </div>

                <span className="w-10 shrink-0 text-right font-body text-[13px] font-medium tabular-nums text-[#171717] sm:text-[14px]">
                  {row.percentage}%
                </span>
              </div>
            ))}
          </div>

          {/* Column 3 (28%): Deliberate Balanced Empty Space (No Write a Review CTA) */}
          <div aria-hidden="true" className="hidden lg:block lg:w-[28%]" />
        </div>

        {/* Review Cards Vertical Stacked List */}
        <div className="mt-8 flex flex-col gap-4">
          {displayedReviews.length === 0 ? (
            <div className="rounded-[12px] border border-[#F2E9EE] bg-white px-5 py-8 text-center shadow-[0_6px_22px_rgba(236,22,140,0.04)]">
              <p className="font-body text-[14px] font-medium text-[#777777] sm:text-[15px]">
                No verified customer reviews yet for this product.
              </p>
            </div>
          ) : (
            displayedReviews.map((review, idx) => {
              const starValue = Math.round(Number(review.rating || 5));
              const reviewImage = review.images?.[0]?.url;

              return (
                <article
                  key={review._id || idx}
                  style={{
                    transitionDelay: revealed ? `${idx * 90}ms` : "0ms",
                  }}
                  className={`rounded-[12px] border border-[#F2E9EE] bg-[#FFFFFF] px-4 py-4 shadow-[0_6px_22px_rgba(236,22,140,0.05)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(236,22,140,0.09)] sm:px-[28px] sm:py-[20px] ${
                    revealed
                      ? "translate-y-0 opacity-100"
                      : "translate-y-5 opacity-0"
                  }`}
                >
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-[235px_1fr_auto] md:items-center lg:gap-7">
                    {/* Customer Information */}
                    <div className="flex items-center gap-3.5">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#F9DDEA] bg-[#FFF0F8] sm:h-14 sm:w-14">
                        {review.customerAvatar ? (
                          <Image
                            src={review.customerAvatar}
                            alt={review.customerName || "Customer"}
                            fill
                            sizes="56px"
                            className="object-cover object-center"
                          />
                        ) : (
                          <span className="font-body text-sm font-semibold text-[#EC168C]">
                            {getInitials(review.customerName)}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate font-body text-[15px] font-semibold text-[#171717] sm:text-[16px]">
                            {review.customerName}
                          </p>
                          {review.verifiedPurchase !== false && (
                            <span
                              title="Verified Purchase"
                              aria-label="Verified Purchase"
                              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#249B35] text-white"
                            >
                              <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </div>

                        {review.createdAt && (
                          <p className="mt-1 flex items-center gap-1.5 font-body text-[12px] text-[#777777] sm:text-[13px]">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#999999]" />
                            <span>{formatReviewDate(review.createdAt)}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Review Content: Golden Stars & Message */}
                    <div className="min-w-0">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Rated ${starValue} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${
                              starIdx < starValue
                                ? "fill-[#F5A900] text-[#F5A900]"
                                : "fill-[#E5E5E5] text-[#E5E5E5]"
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-2 font-body text-[14px] leading-[1.6] text-[#171717] sm:text-[15px]">
                        {review.message}
                      </p>
                    </div>

                    {/* Right Side Customer Uploaded Product Image (if provided) */}
                    {reviewImage && (
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[14px] border border-[#F9DDEA] bg-[#FFF0F8] md:h-[115px] md:w-[150px] md:rounded-[18px]">
                        <Image
                          src={reviewImage}
                          alt="Customer review photo"
                          fill
                          sizes="(max-width: 768px) 80px, 150px"
                          className="object-cover object-center"
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Centered View All Reviews Pill Button */}
        {!showAll && totalReviews > 0 && productSlug && (
          <div className="mt-8 flex justify-center">
            <Link
              href={`/products/${productSlug}/reviews`}
              className="inline-flex w-full max-w-[260px] items-center justify-center gap-2 rounded-[12px] border border-[#EC168C] bg-white px-7 py-2.5 font-body text-[15px] font-semibold text-[#EC168C] transition duration-200 hover:bg-[#EC168C] hover:text-white sm:w-auto"
            >
              <span>View All Reviews</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
