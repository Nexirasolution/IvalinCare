import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomepageCategoryCard from "@/components/HomepageCategoryCard";
import { getSettings } from "@/lib/settings";
import { Home, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 16;

async function getCategories() {
  await connectDB();
  const categories = await Category.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  return JSON.parse(JSON.stringify(categories));
}

export const metadata = {
  title: "All Categories | Ivalincare",
  description:
    "Browse all skincare, hair care, makeup, and botanical personal care categories.",
};

export default async function CategoriesPage({ searchParams }) {
  const { page: pageParam } = await searchParams;
  const [allCategories, settings] = await Promise.all([
    getCategories(),
    getSettings(),
  ]);

  const totalPages = Math.max(1, Math.ceil(allCategories.length / PAGE_SIZE));
  const currentPage = Math.min(
    Math.max(1, parseInt(pageParam || "1", 10) || 1),
    totalPages
  );

  const start = (currentPage - 1) * PAGE_SIZE;
  const categories = allCategories.slice(start, start + PAGE_SIZE);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB] text-[#171923]">
      <Navbar settings={settings} />

      <main className="flex-1 bg-[#F8F9FB]">
        {/* Clean White Header */}
        <section className="border-b border-[#E5E7EB] bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-[4%] lg:py-8">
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
              <span className="font-semibold text-[#171717]">All Categories</span>
            </nav>

            <h1 className="mt-2.5 text-[28px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[34px] lg:text-[38px]">
              All Categories
            </h1>
            <p className="mt-1.5 text-[15px] text-[#737373] sm:text-[16px]">
              Explore our curated collection of botanical skincare and daily care essentials.
            </p>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="mx-auto max-w-[1440px] bg-[#F8F9FB] px-4 py-8 sm:px-6 sm:py-10 lg:px-[4%] lg:py-12">
          {allCategories.length === 0 ? (
            <p className="py-12 text-center text-[15px] text-[#62666D]">
              Categories will appear here once added from the admin panel.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-[14px] md:grid-cols-3 md:gap-[20px] lg:grid-cols-4 lg:gap-[20px]">
                {categories.map((cat) => (
                  <HomepageCategoryCard
                    key={cat._id}
                    category={cat}
                    variant="grid"
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <Pagination currentPage={currentPage} totalPages={totalPages} />
              )}
            </>
          )}
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}

function Pagination({ currentPage, totalPages }) {
  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav className="mt-10 flex items-center justify-center gap-2">
      <PageLink
        page={currentPage - 1}
        disabled={currentPage === 1}
        label="‹ Prev"
      />

      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`dots-${i}`} className="px-2 text-sm text-[#62666D]">
            …
          </span>
        ) : (
          <PageLink key={p} page={p} active={p === currentPage} label={p} />
        )
      )}

      <PageLink
        page={currentPage + 1}
        disabled={currentPage === totalPages}
        label="Next ›"
      />
    </nav>
  );
}

function PageLink({ page, label, active, disabled }) {
  if (disabled) {
    return (
      <span className="rounded-full px-4 py-2 text-sm font-medium text-[#9CA3AF]">
        {label}
      </span>
    );
  }

  return (
    <Link
      href={page <= 1 ? "/categories" : `/categories?page=${page}`}
      className={`rounded-[10px] px-4 py-2 text-sm font-semibold transition ${
        active
          ? "bg-[#43AE55] text-white"
          : "border border-[#E5E7EB] bg-white text-[#171717] hover:border-[#43AE55] hover:text-[#43AE55]"
      }`}
    >
      {label}
    </Link>
  );
}

function getPageNumbers(current, total) {
  const delta = 1;
  const range = [];
  const rangeWithDots = [];
  let last;

  for (let i = 1; i <= total; i++) {
    if (
      i === 1 ||
      i === total ||
      (i >= current - delta && i <= current + delta)
    ) {
      range.push(i);
    }
  }

  for (const i of range) {
    if (last) {
      if (i - last === 2) {
        rangeWithDots.push(last + 1);
      } else if (i - last > 2) {
        rangeWithDots.push("...");
      }
    }
    rangeWithDots.push(i);
    last = i;
  }

  return rangeWithDots;
}
