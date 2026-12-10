"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

function PromotionalCategoryCard({ category }) {
  const imageUrl = category.image?.url || "/images/logo.png";
  const categoryHref = `/products?category=${category._id}`;

  return (
    <div className="group relative h-[190px] w-full overflow-hidden rounded-[9px] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.06)] min-[376px]:h-[210px] min-[1440px]:h-[234px]">
      <Image
        src={imageUrl}
        alt={category.name}
        fill
        sizes="(max-width: 767px) 94vw, (max-width: 1023px) 46vw, 31vw"
        className="object-cover object-center transition-transform duration-[350ms] ease-out group-hover:scale-[1.04]"
      />

      {/* Subtle bottom-left vignette for text legibility without opaque panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/40 via-black/10 to-transparent"
      />

      {/* Bottom-Left Overlaid Title & CTA */}
      <div className="absolute bottom-[19px] left-[18px] z-[2] flex flex-col items-start gap-[16px] min-[376px]:gap-[22px]">
        <h3 className="text-[19px] font-bold leading-[1.2] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)] min-[376px]:text-[22px]">
          {category.name}
        </h3>

        <Link
          href={categoryHref}
          className="inline-flex h-[44px] items-center gap-[10px] rounded-[12px] bg-[#43AE55] px-4 text-[16px] font-semibold text-white transition-colors duration-200 hover:bg-[#369A48] min-[376px]:h-[49px] min-[376px]:text-[18px]"
        >
          <span>Shop Now</span>
          <ArrowRight className="h-5 w-5" strokeWidth={2} />
        </Link>
      </div>
    </div>
  );
}

export default function BestsellerPromotionalSection({ categories = [] }) {
  const promoCategories = categories.slice(0, 3);

  if (promoCategories.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="bestseller-promotional-heading"
      className="w-full bg-[#F8F9FB] px-[18px] py-8 md:px-[28px] md:py-10 lg:px-[46px] lg:py-[46px]"
    >
      <div className="mx-auto w-full max-w-[1760px]">
        {/* Header Row */}
        <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8 lg:mb-[40px]">
          <h2
            id="bestseller-promotional-heading"
            className="text-[24px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[28px] lg:text-[35px]"
          >
            Bestseller Product
          </h2>

          <Link
            href="/products"
            className="group inline-flex shrink-0 items-center gap-[10px] text-[15px] font-medium text-[#43AE55] transition-colors duration-200 hover:text-[#217A3A] sm:text-[17px] lg:text-[19px]"
          >
            <span>View All products</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-5 sm:w-5"
              strokeWidth={2}
            />
          </Link>
        </div>

        {/* 3 Promotional Category Cards */}
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:grid-cols-3 lg:gap-[20px] min-[1440px]:gap-[28px]">
          {promoCategories.map((category) => (
            <PromotionalCategoryCard key={category._id} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
