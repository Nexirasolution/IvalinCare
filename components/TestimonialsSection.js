"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Star, User } from "lucide-react";

export default function TestimonialsSection({ reviews = [] }) {
  const trackRef = useRef(null);
  const [activePage, setActivePage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const updatePagination = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const perView =
      typeof window !== "undefined"
        ? window.innerWidth >= 1024
          ? 3
          : window.innerWidth >= 768
          ? 2
          : 1
        : 3;

    const pages = Math.max(1, Math.ceil(reviews.length / perView));
    setTotalPages(pages);

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 4 || pages <= 1) {
      setActivePage(0);
    } else {
      const ratio = el.scrollLeft / maxScroll;
      setActivePage(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
    }
  }, [reviews.length]);

  useEffect(() => {
    const frame = requestAnimationFrame(updatePagination);
    window.addEventListener("resize", updatePagination);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePagination);
    };
  }, [updatePagination]);

  const scrollToPage = (pageIdx) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const target = totalPages <= 1 ? 0 : (maxScroll * pageIdx) / (totalPages - 1);
    el.scrollTo({ left: target, behavior: "smooth" });
  };

  if (!Array.isArray(reviews) || reviews.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="w-full bg-white px-[18px] py-8 md:px-[28px] md:py-10 lg:px-[32px] lg:py-[48px]"
    >
      <div className="mx-auto w-full max-w-[1760px]">
        <h2
          id="testimonials-heading"
          className="mb-6 text-left text-[26px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[30px] lg:mb-[38px] lg:text-[36px]"
        >
          What Our Customers Say
        </h2>

        {/* Testimonial Cards Carousel */}
        <div
          ref={trackRef}
          onScroll={updatePagination}
          className="scrollbar-hide flex snap-x snap-mandatory gap-[16px] overflow-x-auto scroll-smooth pb-1 md:gap-[20px] lg:gap-[24px]"
        >
          {reviews.map((review) => {
            const ratingValue = Math.min(
              5,
              Math.max(0, Math.round(Number(review.rating || 0)))
            );

            return (
              <article
                key={review._id}
                className="flex min-h-[203px] w-full shrink-0 snap-start flex-col rounded-[12px] border border-[#F2E9EE] bg-white p-[16px] shadow-[0_8px_25px_rgba(236,22,140,0.05)] md:w-[calc((100%-20px)/2)] lg:w-[calc((100%-48px)/3)] lg:p-[19px]"
              >
                {/* Customer Header */}
                <div className="mb-[14px] flex items-center gap-[15px] lg:mb-[17px] lg:gap-[19px]">
                  <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FCE7F1] lg:h-[58px] lg:w-[58px]">
                    {review.customerAvatar ? (
                      <img
                        src={review.customerAvatar}
                        alt={review.customerName || "Customer"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User
                        className="h-6 w-6 text-[#EC168C]"
                        strokeWidth={1.8}
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-[4px]">
                    <p className="truncate text-[17px] leading-snug text-[#171717] lg:text-[20px]">
                      <span className="font-bold">{review.customerName}</span>
                      {review.location ? (
                        <span className="font-medium text-[#737373] text-[15px] lg:text-[18px]">
                          , {review.location}
                        </span>
                      ) : null}
                    </p>

                    <div
                      className="flex items-center gap-[2px]"
                      aria-label={`Rated ${ratingValue} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => {
                        const isFilled = starIdx < ratingValue;
                        return (
                          <Star
                            key={starIdx}
                            className={`h-[18px] w-[18px] lg:h-[21px] lg:w-[21px] ${
                              isFilled
                                ? "fill-[#F5C518] text-[#F5C518]"
                                : "fill-[#E0E2E5] text-[#E0E2E5]"
                            }`}
                            strokeWidth={1.5}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Review Text */}
                <p className="mt-0 line-clamp-3 overflow-hidden text-ellipsis text-[15px] font-normal leading-[1.5] text-[#62666D] lg:text-[19px]">
                  {review.message}
                </p>
              </article>
            );
          })}
        </div>

        {/* Carousel Pagination Indicators */}
        {totalPages > 1 && (
          <div
            role="tablist"
            aria-label="Testimonial slides"
            className="mt-[22px] flex items-center justify-center gap-[11px]"
          >
            {Array.from({ length: totalPages }).map((_, idx) => {
              const isActive = idx === activePage;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to testimonial slide ${idx + 1}`}
                  onClick={() => scrollToPage(idx)}
                  className={`h-[14px] w-[14px] rounded-full transition-colors duration-200 ${
                    isActive
                      ? "bg-[#43AE55]"
                      : "bg-[#F4C9DF] hover:bg-[#EC168C]/50"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
