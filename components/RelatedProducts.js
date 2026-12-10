"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import HomepageProductCard from "./HomepageProductCard";
import { ArrowRight } from "lucide-react";

const WISHLIST_STORAGE_KEY = "ival_wishlist_v1";

export default function RelatedProducts({ products = [], categoryId }) {
  const { addItem } = useCart();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch {}
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  if (!products || products.length === 0) return null;

  return (
    <section
      aria-labelledby="related-products-heading"
      className="w-full border-t border-[#E5E7EB] bg-[#F8F9FB]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-[4%] lg:py-14">
        {/* Header */}
        <div className="mb-7 flex items-center justify-between gap-4">
          <h2
            id="related-products-heading"
            className="text-left text-[24px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[28px] lg:text-[32px]"
          >
            Related Products
          </h2>

          {categoryId && (
            <Link
              href={`/products?category=${categoryId}`}
              className="group inline-flex shrink-0 items-center gap-2 text-[15px] font-medium text-[#43AE55] transition-colors hover:text-[#217A3A] sm:text-[17px]"
            >
              <span>View All</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-5 sm:w-5"
                strokeWidth={2}
              />
            </Link>
          )}
        </div>

        {/* Exact Homepage Product Card Grid: 4 desktop, 2 tablet, 2 mobile */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-[20px] md:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <HomepageProductCard
              key={product._id}
              product={product}
              index={index}
              isWishlisted={wishlist.includes(product._id)}
              onToggleWishlist={toggleWishlist}
              onAddToCart={(p) => addItem(p, 1)}
              variant="grid"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
