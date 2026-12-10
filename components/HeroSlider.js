"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const DEFAULT_HERO_SLIDE = {
  _id: "default-hero",
  title: "Ivalincare Banner",
  ctaLink: "/products",
  image: {
    url: "/images/categories/makeup.png",
  },
};

export default function HeroSlider() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/banners?activeOnly=true")
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setSlides(Array.isArray(d.banners) ? d.banners : []);
      })
      .catch(() => {
        if (active) setSlides([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="w-full bg-[#F8F9FB] px-[18px] pt-5 md:px-[28px] md:pt-7 lg:px-[48px] lg:pt-[35px]">
        <div className="mx-auto h-[240px] w-full max-w-[1760px] animate-pulse rounded-[9px] bg-[#EAF8DD] sm:h-[340px] md:h-[460px] lg:h-[540px] xl:h-[600px] 2xl:h-[648px]" />
      </section>
    );
  }

  const displaySlides = slides.length > 0 ? slides : [DEFAULT_HERO_SLIDE];

  return (
    <section className="hero-slider relative w-full bg-[#F8F9FB] px-[18px] pt-5 md:px-[28px] md:pt-7 lg:px-[48px] lg:pt-[35px]">
      <div className="mx-auto w-full max-w-[1760px] overflow-hidden rounded-[9px] bg-[#EAF8DD]">
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={
            displaySlides.length > 1
              ? { delay: 5000, disableOnInteraction: false }
              : false
          }
          pagination={displaySlides.length > 1 ? { clickable: true } : false}
          loop={displaySlides.length > 1}
          className="w-full"
        >
          {displaySlides.map((slide) => {
            const imageUrl = slide.image?.url || DEFAULT_HERO_SLIDE.image.url;
            const altText = slide.title || "Ivalincare Banner";

            return (
              <SwiperSlide key={slide._id || imageUrl}>
                <div className="relative h-[240px] w-full overflow-hidden sm:h-[340px] md:h-[460px] lg:h-[540px] xl:h-[600px] 2xl:h-[648px]">
                  <img
                    src={imageUrl}
                    alt={altText}
                    className="h-full w-full object-cover object-center"
                  />

                  {slide.ctaLink && (
                    <Link
                      href={slide.ctaLink}
                      aria-label={altText}
                      className="absolute inset-0 z-10"
                    />
                  )}
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      <style jsx global>{`
        .hero-slider .swiper-pagination {
          bottom: 12px !important;
        }
        .hero-slider .swiper-pagination-bullet {
          background: rgba(255, 255, 255, 0.75);
          opacity: 1;
          width: 8px;
          height: 8px;
          transition: all 0.2s ease;
        }
        .hero-slider .swiper-pagination-bullet-active {
          background: #4CAF50;
          width: 20px;
          border-radius: 9999px;
        }
      `}</style>
    </section>
  );
}
