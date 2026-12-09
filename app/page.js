import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Review from "@/models/Review";
import "@/models/Order";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ShopByCategorySection from "@/components/ShopByCategorySection";
import BestsellerSection from "@/components/BestsellerSection";
import BestsellerPromotionalSection from "@/components/BestsellerPromotionalSection";
import TrustedBrandsSection from "@/components/TrustedBrandsSection";
import FeaturedProductsSection from "@/components/FeaturedProductsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ScrollReveal from "@/components/ScrollReveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { LeafIcon } from "@/components/Icons";
import HeroSlider from "@/components/HeroSlider";
import { ArrowRight } from "lucide-react";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";

async function getData() {
  await connectDB();
  const [categories, bestSelling, rawReviews] = await Promise.all([
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Product.find({ isActive: true, isFeatured: true })
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .lean(),
    Review.find({ status: "approved" })
      .populate("order", "customer.city")
      .select("customerName customerAvatar rating message order createdAt")
      .sort({ createdAt: -1 })
      .limit(12)
      .lean(),
  ]);

  const reviews = rawReviews.map((rev) => ({
    _id: String(rev._id),
    customerName: rev.customerName,
    customerAvatar: rev.customerAvatar || "",
    location: rev.order?.customer?.city || "",
    rating: rev.rating,
    message: rev.message,
  }));

  return {
    categories: JSON.parse(JSON.stringify(categories)),
    bestSelling: JSON.parse(JSON.stringify(bestSelling)),
    reviews,
  };
}

export default async function HomePage() {
  const { categories, bestSelling, reviews } = await getData();
  const settings = await getSettings();

  return (
    <>
      <Navbar settings={settings} />

      <HeroSlider />

      {/* Categories */}
      <ScrollReveal variant="fade-up">
        <ShopByCategorySection categories={categories} />
      </ScrollReveal>

      {/* Best Selling products */}
      <ScrollReveal variant="zoom-soft">
        <BestsellerSection products={bestSelling} categories={categories} />
      </ScrollReveal>

      {/* Promotional Category Cards + Trusted Brands */}
      <ScrollReveal variant="slide-right">
        <BestsellerPromotionalSection categories={categories} />
        <TrustedBrandsSection storeName={settings?.storeName || "Ivalincare"} />
      </ScrollReveal>

      {/* Featured Products */}
      <ScrollReveal variant="fade-up">
        <FeaturedProductsSection initialProducts={bestSelling} categories={categories} />
      </ScrollReveal>

      {/* Rooted in Tradition, Made for Today Brand Story CTA Banner */}
      <ScrollReveal variant="zoom-soft">
        <section className="w-full bg-white px-[20px] py-10 sm:px-[5%] sm:py-14">
          <div className="relative mx-auto max-w-[1480px] overflow-hidden rounded-[16px] border border-[#E8F0E5] bg-gradient-to-br from-[#F0F8EB] via-[#F7FBF5] to-[#FCEEF4]/85 px-6 py-8 sm:px-10 sm:py-10 lg:flex lg:min-h-[320px] lg:items-center lg:justify-between lg:gap-10 lg:px-[64px] lg:py-[48px]">
            {/* Subtle Botanical Organic Curved Background & Outlined Leaves */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 320"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M740,0 C820,90 950,150 1200,120 L1200,0 Z"
                fill="#FFFFFF"
                fillOpacity="0.45"
              />
              <path
                d="M540,320 C720,235 940,295 1200,190 L1200,320 Z"
                fill="#FCEEF4"
                fillOpacity="0.65"
              />
            </svg>

            <svg
              aria-hidden="true"
              viewBox="0 0 180 180"
              fill="none"
              className="pointer-events-none absolute -right-4 -top-4 h-36 w-36 opacity-30"
            >
              <path
                d="M165,15 C110,25 68,62 48,132 C108,118 148,76 165,15 Z"
                stroke="#43AE55"
                strokeWidth="1.4"
              />
              <path
                d="M158,22 C118,58 84,92 54,126"
                stroke="#43AE55"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>

            <svg
              aria-hidden="true"
              viewBox="0 0 140 140"
              fill="none"
              className="pointer-events-none absolute -bottom-4 left-4 hidden h-28 w-28 opacity-25 sm:block"
            >
              <path
                d="M12,124 C22,68 58,34 114,22 C100,74 64,108 12,124 Z"
                stroke="#217A3A"
                strokeWidth="1.3"
              />
            </svg>

            {/* Left Content */}
            <div className="relative z-10 text-left lg:w-[58%]">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E8F0E5] bg-white text-[#217A3A]">
                <LeafIcon className="h-5 w-5" />
              </span>

              <h2 className="mt-4 text-[30px] font-bold leading-[1.18] tracking-tight text-[#217A3A] sm:text-[36px] lg:text-[42px]">
                Rooted in Tradition, Made for Today
              </h2>

              <p className="mt-3 max-w-[580px] text-[15px] leading-[1.8] text-[#626262] sm:text-[16px]">
                Every product is a promise — of purity, of craftsmanship, and of centuries-old
                wellness wisdom brought into your everyday life.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex h-[54px] items-center justify-center gap-2.5 rounded-[12px] border border-[#CFE4CE] bg-white px-[28px] text-[16px] font-semibold text-[#217A3A] transition-colors duration-200 hover:border-[#43AE55] hover:bg-[#43AE55] hover:text-white"
              >
                <span>Discover the Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right Brand Logo */}
            <div className="relative z-10 mt-8 flex items-center justify-center lg:mt-0 lg:w-[42%]">
              <Image
                src="/images/logo.png"
                alt="Ivalincare"
                width={300}
                height={300}
                style={{ objectFit: "contain", objectPosition: "center" }}
                className="h-auto w-[220px] max-w-[300px] bg-transparent object-contain sm:w-[260px] lg:w-[300px]"
              />
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Customer Testimonials */}
      <ScrollReveal variant="fade-up">
        <TestimonialsSection reviews={reviews} />
      </ScrollReveal>

      {/* Floating WhatsApp button: sits above the mobile bottom nav, never over it */}
      <WhatsAppButton />

      <Footer settings={settings} />
    </>
  );
}