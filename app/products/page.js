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
    <div className="min-h-screen bg-[#F8F9FB] text-[#171923]">
      <Navbar settings={settings} />

      {/* Clean White Header */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#737373] sm:text-sm"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[#737373] transition hover:text-[#43AE55]"
            >
              <Home className="h-3.5 w-3.5 text-[#43AE55]" strokeWidth={2} />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
            <span className="font-semibold text-[#171717]">All Products</span>
          </nav>

          <h1 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[34px] lg:text-[36px]">
            All Products
          </h1>

          <p className="mt-1.5 text-[15px] text-[#737373] sm:text-base">
            Explore our complete range of skincare, makeup and hair care essentials.
          </p>
        </div>
      </section>

      {/* Main Two-Column Products Area */}
      <main className="mx-auto max-w-[1600px] bg-[#F8F9FB] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_1fr]">
              <div className="hidden h-[560px] animate-pulse rounded-[12px] border border-[#E5E7EB] bg-white lg:block" />
              <div className="h-[620px] animate-pulse rounded-[12px] border border-[#E5E7EB] bg-white" />
            </div>
          }
        >
          <ProductsGrid initialCategory={category} initialSearch={search} />
        </Suspense>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
