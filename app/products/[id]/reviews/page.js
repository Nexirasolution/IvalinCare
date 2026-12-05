import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";
import { getSettings } from "@/lib/settings";
import { getProductReviewsSummary } from "@/lib/reviews";

export const dynamic = "force-dynamic";

export default async function ProductAllReviewsPage({ params }) {
  const { id } = await params;
  await connectDB();
  const product = await Product.findOne({ slug: id, isActive: true })
    .select("name slug")
    .lean();

  if (!product) notFound();

  const [settings, reviewSummary] = await Promise.all([
    getSettings(),
    getProductReviewsSummary(product._id),
  ]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-[#171717]">
      <Navbar settings={settings} />

      <main className="flex-1">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 pt-6 sm:px-[5%] sm:pt-8">
          <BackButton fallbackHref={`/products/${product.slug}`} />
          <Link
            href={`/products/${product.slug}`}
            className="text-sm font-semibold text-[#249B35] hover:underline"
          >
            Back to {product.name}
          </Link>
        </div>

        <CustomerReviewsSection
          productSlug={product.slug}
          reviews={reviewSummary.reviews}
          averageRating={reviewSummary.averageRating}
          totalReviews={reviewSummary.totalReviews}
          distribution={reviewSummary.distribution}
          showAll
        />
      </main>

      <Footer settings={settings} />
    </div>
  );
}
