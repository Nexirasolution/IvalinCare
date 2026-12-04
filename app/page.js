import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ShopByCategorySection from "@/components/ShopByCategorySection";
import BestsellerSection from "@/components/BestsellerSection";
import FeaturedProductsSection from "@/components/FeaturedProductsSection";
import ScrollReveal from "@/components/ScrollReveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { LeafIcon } from "@/components/Icons";
import HeroSlider from "@/components/HeroSlider";
import { ArrowRight, Leaf, FlaskConical, Award, HeartHandshake } from "lucide-react";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";

async function getData() {
  await connectDB();
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
  const bestSelling = await Product.find({ isActive: true, isFeatured: true })
    .populate("category", "name slug")
    .sort({ createdAt: -1 })
    .lean();
  return {
    categories: JSON.parse(JSON.stringify(categories)),
    bestSelling: JSON.parse(JSON.stringify(bestSelling)),
  };
}

const WHY_CHOOSE = [
  {
    title: "100% Handmade",
    desc: "Crafted carefully in small batches",
    icon: Leaf,
  },
  {
    title: "Botanical Ingredients",
    desc: "Clean and gentle plant extracts",
    icon: FlaskConical,
  },
  {
    title: "Premium Quality",
    desc: "Thoughtfully tested formulations",
    icon: Award,
  },
  {
    title: "Everyday Skincare",
    desc: "Simple rituals made for daily care",
    icon: HeartHandshake,
  },
];

export default async function HomePage() {
  const { categories, bestSelling } = await getData();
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

      {/* Featured Products */}
      <ScrollReveal variant="slide-right">
        <FeaturedProductsSection initialProducts={bestSelling} categories={categories} />
      </ScrollReveal>

      {/* Why Choose Us */}
      <ScrollReveal variant="slide-left">
        <section className="relative w-full overflow-hidden bg-white px-[5%] py-12 sm:py-[60px]">
          {/* Animated Light Pink, Light Green & White Flowing Waves + Botanical Leaves */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 240"
              preserveAspectRatio="none"
              className="animate-wave-slow absolute left-0 top-0 h-28 w-full sm:h-40"
            >
              <path
                d="M0,0 L1440,0 L1440,95 C1180,155 920,45 640,95 C380,140 180,55 0,110 Z"
                fill="#EAF8DD"
                fillOpacity="0.65"
              />
            </svg>
            <svg
              viewBox="0 0 1440 240"
              preserveAspectRatio="none"
              className="animate-wave-reverse absolute bottom-0 left-0 h-32 w-full sm:h-44"
            >
              <path
                d="M0,145 C290,75 590,195 920,120 C1160,65 1310,90 1440,125 L1440,240 L0,240 Z"
                fill="#FCE8F1"
                fillOpacity="0.72"
              />
              <path
                d="M0,185 C340,140 660,220 1020,165 C1210,136 1350,160 1440,180 L1440,240 L0,240 Z"
                fill="#FFFFFF"
                fillOpacity="0.75"
              />
            </svg>

            {/* Top-right & bottom-left animated botanical leaves */}
            <svg
              viewBox="0 0 140 120"
              fill="none"
              className="animate-leaf-sway absolute right-3 top-3 hidden w-24 sm:block lg:right-8 lg:w-32"
            >
              <path
                d="M132,20 C90,12 52,32 28,68 C74,76 112,58 132,20 Z"
                fill="#A7F3D0"
                fillOpacity="0.55"
              />
              <path
                d="M126,24 C92,40 64,54 34,66"
                stroke="#168B20"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            <svg
              viewBox="0 0 140 120"
              fill="none"
              className="animate-leaf-float absolute bottom-3 left-3 hidden w-24 sm:block lg:left-8 lg:w-32"
            >
              <path
                d="M12,96 C20,52 58,24 108,24 C94,72 56,96 12,96 Z"
                fill="#86EFAC"
                fillOpacity="0.48"
              />
              <path
                d="M18,92 C48,68 74,48 102,28"
                stroke="#168B20"
                strokeOpacity="0.35"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="relative z-10 mx-auto max-w-[1280px]">
            <div className="mb-9 flex flex-col items-center text-center sm:mb-10">
              <div className="flex w-full max-w-md items-center justify-center gap-3">
                <span className="h-[1px] flex-1 bg-[#EC168C]/35" />
                <span className="text-[12px] font-semibold uppercase tracking-[3px] text-[#EC168C]">
                  OUR PROMISE
                </span>
                <span className="h-[1px] flex-1 bg-[#EC168C]/35" />
              </div>

              <h2 className="mt-2.5 font-display text-3xl font-bold italic leading-[1.14] tracking-tight sm:text-4xl lg:text-[44px]">
                <span className="text-[#168B20]">Why Choose</span>{" "}
                <span className="text-[#EC168C]">Us?</span>
              </h2>

              <p className="mt-2 max-w-xl text-[15px] text-[#666666] sm:text-[16px]">
                Thoughtful skincare for your everyday beauty rituals.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group flex flex-col items-center rounded-[20px] border border-[#E9E5DB] bg-white/95 p-6 text-center shadow-[0_6px_22px_rgba(32,32,32,0.04)] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-[#4CAF50]/45 hover:shadow-[0_12px_28px_rgba(22,139,32,0.09)] sm:p-[28px]"
                  >
                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#4CAF50] text-white shadow-[0_6px_16px_rgba(76,175,80,0.24)] transition duration-300 group-hover:scale-105 group-hover:bg-[#168B20]">
                      <Icon className="h-6 w-6" strokeWidth={1.85} />
                    </span>
                    <h3 className="mt-4 font-body text-[17px] font-semibold text-[#202020]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#666666]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Rooted in Tradition, Made for Today Split Editorial Banner */}
      <ScrollReveal variant="zoom-soft">
        <section className="w-full bg-white px-[5%] py-10 sm:py-14">
          <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[24px] border border-[#D8ECD4] bg-gradient-to-br from-[#F2F9EF] via-[#EAF6E8] to-[#E4F2E1] px-6 py-9 sm:px-10 sm:py-10 lg:flex lg:min-h-[320px] lg:items-center lg:justify-between lg:gap-10 lg:px-14 lg:py-8">
            {/* Subtle Animated Light Pink, White & Light Green Organic Wave + Swaying Leaves */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 320"
              preserveAspectRatio="none"
              className="animate-wave-slow pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M740,0 C820,90 950,150 1200,120 L1200,0 Z"
                fill="#FFFFFF"
                fillOpacity="0.45"
              />
              <path
                d="M540,320 C720,235 940,295 1200,190 L1200,320 Z"
                fill="#FCE8F1"
                fillOpacity="0.6"
              />
            </svg>

            <svg
              aria-hidden="true"
              viewBox="0 0 180 180"
              fill="none"
              className="animate-leaf-sway pointer-events-none absolute -right-4 -top-4 h-40 w-40 opacity-40"
            >
              <path
                d="M165,15 C110,25 68,62 48,132 C108,118 148,76 165,15 Z"
                stroke="#4CAF50"
                strokeWidth="1.4"
              />
              <path
                d="M158,22 C118,58 84,92 54,126"
                stroke="#4CAF50"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 140 140"
              fill="none"
              className="animate-leaf-float pointer-events-none absolute -bottom-4 left-4 hidden h-28 w-28 opacity-30 sm:block"
            >
              <path
                d="M12,124 C22,68 58,34 114,22 C100,74 64,108 12,124 Z"
                stroke="#168B20"
                strokeWidth="1.3"
              />
            </svg>

            {/* Left Content (~56%): preserved typography, hierarchy, and CTA */}
            <div className="relative z-10 text-center lg:w-[56%] lg:text-left">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#168B20] shadow-sm">
                <LeafIcon className="h-5 w-5" />
              </span>

              <h2 className="mt-4 font-display text-2xl font-bold italic leading-[1.16] text-[#176B2B] sm:text-3xl lg:text-[40px]">
                Rooted in Tradition, Made for Today
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.6] text-[#555555] sm:text-[16px] lg:mx-0">
                Every product is a promise — of purity, of craftsmanship, and of centuries-old
                wellness wisdom brought into your everyday life.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#4CAF50]/35 bg-white px-7 py-3 text-[15px] font-semibold text-[#168B20] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#168B20] hover:bg-[#168B20] hover:text-white"
              >
                <span>Discover the Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right Brand Logo Composition (~44%): sized proportionally to fit banner height */}
            <div className="relative z-10 mt-6 flex items-center justify-center lg:mt-0 lg:w-[44%]">
              <div className="flex items-center justify-center bg-transparent">
                <Image
                  src="/images/logo.png"
                  alt="Ivalincare"
                  width={340}
                  height={340}
                  style={{ objectFit: "contain", objectPosition: "center" }}
                  className="-my-6 h-[220px] w-[220px] bg-transparent object-contain object-center sm:-my-8 sm:h-[260px] sm:w-[260px] lg:-my-10 lg:h-[310px] lg:w-[310px]"
                />
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Floating WhatsApp button: sits above the mobile bottom nav, never over it */}
      <WhatsAppButton />

      <Footer settings={settings} />
    </>
  );
}