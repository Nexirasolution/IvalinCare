"use client";

import { useState } from "react";

export default function ProductAccordion({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items || items.length === 0) return null;

  const activeItem = items[activeIndex] || items[0];

  return (
    <section
      aria-label="Product details tabs"
      className="mt-10 rounded-[12px] border border-[#E5E7EB] bg-white px-5 py-6 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:mt-12 sm:px-8 sm:py-8"
    >
      {/* Horizontal Underline Tabs */}
      <div
        role="tablist"
        aria-label="Product information sections"
        className="scrollbar-hide flex flex-row items-center gap-6 overflow-x-auto border-b border-[#E5E7EB] pb-3.5 sm:gap-9"
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              className={`relative shrink-0 whitespace-nowrap bg-transparent px-1 py-0.5 text-[15px] transition-colors duration-200 focus-visible:outline-none sm:text-[16px] ${
                isActive
                  ? "font-semibold text-[#43AE55]"
                  : "font-medium text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span>{item.title}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[15px] left-0 right-0 h-[2px] bg-[#43AE55]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <div
        key={activeItem?.title}
        role="tabpanel"
        className="bg-white pb-1 pt-6 text-[15px] leading-[1.75] text-[#62666D] sm:pt-7 sm:text-[16px]"
      >
        {activeItem?.content}
      </div>
    </section>
  );
}
