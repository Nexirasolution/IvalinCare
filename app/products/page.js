import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductsGrid from "@/components/ProductsGrid";
import { getSettings } from "@/lib/settings";
import { Home, ChevronRight } from "lucide-react";

export const metadata = {
  title: "All Products | Ivalincare",
  description:
    "Explore our complete range of natural skincare, makeup and hair care essentials.",
};

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;
  const category = sp?.category || "";
  const search = sp?.search || "";
  const settings = await getSettings();

  return (
    <div className="min-h-screen bg-[#FFFAFC] text-[#171717]">
      <Navbar settings={settings} />

      {/* Page Header & Banner */}
      <section className="relative overflow-hidden border-b border-[#F4C9DF]/40 bg-gradient-to-r from-white via-[#FFF8FB] to-[#FCE5F0]/65">
        {/* Soft pink organic wave on right side */}
        <svg
          aria-hidden="true"
          viewBox="0 0 700 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-[58%] max-w-[680px]"
        >
          <defs>
            <linearGradient id="allProductsBannerWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCE5F0" stopOpacity="0.2" />
              <stop offset="55%" stopColor="#FBCFE8" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#F9A8D4" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path
            d="M120,180 C210,120 285,35 425,45 C540,54 615,15 700,0 L700,180 Z"
            fill="url(#allProductsBannerWave)"
          />
        </svg>

        <div className="relative z-10 mx-auto flex min-h-[130px] max-w-[1440px] items-center justify-between gap-6 px-4 py-5 sm:px-6 lg:min-h-[150px] lg:px-10 lg:py-4">
          {/* Left: Breadcrumb, Heading & Subtitle */}
          <div className="max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-medium text-[#777777] sm:text-sm"
            >
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[#555555] transition hover:text-[#EC168C]"
              >
                <Home className="h-3.5 w-3.5 text-[#EC168C]" strokeWidth={2.1} />
                <span>Home</span>
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#999999]" />
              <span className="font-semibold text-[#EC168C]">All Products</span>
            </nav>

            <div className="mt-2 flex items-center gap-2.5">
              <h1 className="font-display text-3xl font-bold italic leading-[1.1] tracking-tight sm:text-4xl lg:text-[46px]">
                <span className="text-[#168B20]">All</span>{" "}
                <span className="text-[#EC168C]">Products</span>
              </h1>

              {/* Small green leaf beside heading */}
              <svg
                aria-hidden="true"
                viewBox="0 0 40 36"
                fill="none"
                className="-mt-4 h-7 w-7 shrink-0 sm:h-8 sm:w-8"
              >
                <defs>
                  <linearGradient id="headingLeafGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#249E18" />
                    <stop offset="100%" stopColor="#84E148" />
                  </linearGradient>
                </defs>
                <path
                  d="M4,30 C6,12 20,4 36,6 C28,22 18,28 4,30 Z"
                  fill="url(#headingLeafGrad)"
                />
                <path
                  d="M5,29 C14,21 24,14 33,8"
                  stroke="#ECFCCB"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeOpacity="0.7"
                />
              </svg>
            </div>

            <p className="mt-2 text-sm text-[#555555] sm:text-base">
              Explore our complete range of skincare, makeup and hair care essentials.
            </p>
          </div>
        </div>
      </section>

      {/* Main Two-Column Products Area with Bottom Light Green Gradient Waves */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className="h-44 w-full sm:h-56 lg:h-64"
          >
            <defs>
              <linearGradient id="productsBotGreenWave" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D7F7C4" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#EAF8DD" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#C8F2B0" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path
              d="M0,120 C240,35 460,185 740,130 C990,82 1210,25 1440,95 L1440,260 L0,260 Z"
              fill="url(#productsBotGreenWave)"
            />
            <path
              d="M0,185 C310,130 580,220 920,160 C1150,120 1310,165 1440,140 L1440,260 L0,260 Z"
              fill="#B8E59D"
              fillOpacity="0.28"
            />
          </svg>
        </div>

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
              <div className="hidden h-[560px] animate-pulse rounded-[22px] bg-white shadow-sm lg:block" />
              <div className="h-[620px] animate-pulse rounded-[22px] bg-white shadow-sm" />
            </div>
          }
        >
          <ProductsGrid initialCategory={category} initialSearch={search} />
        </Suspense>
      </main>
      </div>

      <Footer settings={settings} />
    </div>
  );
}
