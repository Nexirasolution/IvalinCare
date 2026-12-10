"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HomepageCategoryCard from "./HomepageCategoryCard";

export default function ShopByCategorySection({ categories = [] }) {
  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="w-full bg-[#F8F9FB] px-[18px] py-8 md:px-[28px] md:py-10 lg:px-[38px] lg:py-[38px]"
    >
      <div className="mx-auto w-full max-w-[1760px]">
        {/* Header Row */}
        <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8 lg:mb-[40px]">
          <h2
            id="shop-by-category-heading"
            className="text-[24px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[28px] lg:text-[35px]"
          >
            Product Categories
          </h2>

          <Link
            href="/categories"
            className="group inline-flex shrink-0 items-center gap-[10px] text-[15px] font-medium text-[#43AE55] transition-colors duration-200 hover:text-[#217A3A] sm:text-[17px] lg:text-[20px]"
          >
            <span>View All Categories</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-5 sm:w-5"
              strokeWidth={2}
            />
          </Link>
        </div>

        {/* Category Cards */}
        {categories.length === 0 ? (
          <p className="py-6 text-center text-[15px] text-[#60646C]">
            Categories will appear here once added from the admin panel.
          </p>
        ) : (
          <div className="scrollbar-hide flex flex-nowrap gap-[12px] overflow-x-auto pb-1 snap-x snap-mandatory touch-pan-x md:gap-[18px] lg:gap-[24px]">
            {categories.map((cat) => (
              <HomepageCategoryCard key={cat._id} category={cat} variant="compact" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
