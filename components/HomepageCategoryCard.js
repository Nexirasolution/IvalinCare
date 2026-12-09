"use client";

import Image from "next/image";
import Link from "next/link";

export default function HomepageCategoryCard({
  category,
  variant = "compact",
  className = "",
}) {
  const isGrid = variant === "grid";

  return (
    <Link
      href={`/products?category=${category._id}`}
      className={`group flex flex-col items-center justify-center rounded-[12px] border border-[#F2E9EE] bg-white text-center shadow-[0_6px_18px_rgba(236,22,140,0.05)] transition-all duration-[250ms] ease-out hover:-translate-y-[3px] hover:border-[#EC168C]/50 hover:shadow-[0_10px_24px_rgba(236,22,140,0.11)] ${
        isGrid
          ? "h-full w-full gap-[12px] p-[20px]"
          : "h-[120px] w-[136px] shrink-0 snap-start p-3.5 min-[376px]:h-[130px] min-[376px]:w-[148px] md:h-[135px] md:w-[190px] md:p-[18px] xl:h-[140px] xl:w-[205px]"
      } ${className}`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-[8px] bg-[#FFF5FA] ${
          isGrid
            ? "h-[72px] w-[72px] sm:h-[80px] sm:w-[80px]"
            : "mb-[9px] h-[52px] w-[52px] min-[376px]:h-[58px] min-[376px]:w-[58px] md:h-[68px] md:w-[68px]"
        }`}
      >
        <Image
          src={category.image?.url || "/images/logo.png"}
          alt={category.name}
          fill
          sizes={isGrid ? "80px" : "(max-width: 767px) 58px, 68px"}
          className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>

      <span
        className={`line-clamp-1 text-center font-semibold leading-tight text-[#171717] transition-colors group-hover:text-[#43AE55] ${
          isGrid
            ? "text-[16px] sm:text-[18px]"
            : "text-[14px] min-[376px]:text-[16px] md:text-[19px]"
        }`}
      >
        {category.name}
      </span>
    </Link>
  );
}
