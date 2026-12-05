"use client";

import { useState } from "react";

export default function ProductAccordion({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items || items.length === 0) return null;

  const activeItem = items[activeIndex] || items[0];

  return (
    <section
      aria-label="Product details tabs"
      className="mt-10 rounded-[22px] border border-[#F2ECF0] bg-white px-5 py-6 shadow-[0_6px_22px_rgba(32,32,32,0.03)] sm:mt-12 sm:px-8 sm:py-8"
    >
      {/* Clean Modern Horizontal Underline Tabs */}
      <div
        role="tablist"
        aria-label="Product information sections"
        className="scrollbar-hide flex flex-row items-center gap-6 overflow-x-auto border-b border-[#E9E5DB] pb-3.5 sm:gap-9"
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
                  ? "font-semibold text-[#EC168C]"
                  : "font-medium text-[#666666] hover:text-[#202020]"
              }`}
            >
              <span>{item.title}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[15px] left-0 right-0 h-[2px] bg-[#EC168C]"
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
        className="bg-white pb-2 pt-6 text-[15px] leading-[1.75] text-[#666666] transition-opacity duration-300 sm:pt-7 sm:text-[16px]"
      >
        {activeItem?.content}
      </div>
    </section>
  );
}
