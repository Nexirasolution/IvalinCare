import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import "@/models/Category";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductDetailActions from "@/components/ProductDetailActions";
import { LeafIcon } from "@/components/Icons";
import ProductGallery from "@/components/ProductGallery";
import ProductAccordion from "@/components/ProductAccordion";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";
import RelatedProducts from "@/components/RelatedProducts";
import BackButton from "@/components/BackButton";
import { getSettings } from "@/lib/settings";
import { getProductReviewsSummary } from "@/lib/reviews";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

async function getProduct(slug) {
  await connectDB();
  const product = await Product.findOne({ slug, isActive: true })
    .populate("category", "name slug")
    .lean();
  return product ? JSON.parse(JSON.stringify(product)) : null;
}

async function getRelatedProducts(product) {
  await connectDB();
  const related = await Product.find({
    category: product.category?._id,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate("category", "name slug")
    .limit(8)
    .lean();
  return JSON.parse(JSON.stringify(related));
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const [related, settings, reviewSummary] = await Promise.all([
    getRelatedProducts(product),
    getSettings(),
    getProductReviewsSummary(product._id),
  ]);
  const media = (product.media?.length ? product.media : product.images) || [];

  const inStock = Number(product.stock) > 0;
  const reviewsList = reviewSummary.reviews || [];
  const reviewCount = Number(reviewSummary.totalReviews || product.reviewCount || 0);
  const rating = Number(
    reviewCount > 0 ? reviewSummary.averageRating : product.rating ?? 0
  );
  const hasRating = rating > 0 || reviewCount > 0;

  const shortDesc =
    product.shortDescription ||
    product.description ||
    "Crafted with natural, gentle botanical ingredients for healthy, radiant skin.";

  const tabItems = [
    {
      title: "Product Description",
      content: (
        <div className="space-y-3">
          <p className="whitespace-pre-line">
            {product.description || product.shortDescription || shortDesc}
          </p>
          <p className="text-sm text-[#777777]">
            Availability:{" "}
            <span className="font-semibold text-[#171717]">
              {inStock ? `${product.stock} in stock` : "Currently unavailable"}
            </span>
          </p>
        </div>
      ),
    },
    ...(product.ingredients || product.keyIngredients
      ? [
          {
            title: "Key Ingredients",
            content: (
              <p className="whitespace-pre-line">
                {product.ingredients || product.keyIngredients}
              </p>
            ),
          },
        ]
      : []),
    {
      title: "Benefits",
      content: (
        <div className="space-y-5">
          {product.benefits && (
            <p className="whitespace-pre-line leading-[1.75]">{product.benefits}</p>
          )}
          <div className="flex flex-wrap gap-3 pt-1">
            {product.attributes?.handmade && <Tag label="Handmade with Care" />}
            {product.attributes?.natural && <Tag label="100% Natural" />}
            {product.attributes?.ecoFriendly && <Tag label="Eco-Friendly" />}
            {!product.benefits &&
              !product.attributes?.handmade &&
              !product.attributes?.natural &&
              !product.attributes?.ecoFriendly && (
                <p>Formulated for gentle everyday care with carefully selected ingredients.</p>
              )}
          </div>
        </div>
      ),
    },
    ...(product.howToUse || product.usage
      ? [
          {
            title: "How to Use",
            content: (
              <p className="whitespace-pre-line">
                {product.howToUse || product.usage}
              </p>
            ),
          },
        ]
      : []),
    {
      title: `Customer Reviews${reviewCount > 0 ? ` (${reviewCount})` : ""}`,
      content:
        reviewsList.length > 0 ? (
          <div className="space-y-4">
            {reviewsList.map((rev, idx) => (
              <div
                key={rev._id || idx}
                className="rounded-2xl border border-[#F2E9EE] bg-[#FFFCFD] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#171717]">
                    {rev.customerName || rev.name || rev.author || "Verified Customer"}
                  </span>
                  {Number(rev.rating) > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F4B400]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <span>{Number(rev.rating).toFixed(1)}</span>
                    </span>
                  )}
                </div>
                {(rev.message || rev.comment) && (
                  <p className="mt-1.5 text-sm text-[#555555]">
                    {rev.message || rev.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#777777]">
            {hasRating
              ? `Rated ${rating.toFixed(1)} out of 5 across ${reviewCount.toLocaleString("en-IN")} customer reviews.`
              : "No customer reviews yet for this product."}
          </p>
        ),
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFFCFD] text-[#171717]">
      <Navbar settings={settings} />

      {/* Main Product Showcase Section */}
      <section className="relative overflow-hidden">
        {/* Subtle Organic Pink & Green Gradient Decorations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-8 h-96 w-96 rounded-full bg-[#FCE5F0]/55 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#EAF8DD]/65 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:min-h-[85vh] lg:px-[4%] lg:py-10">
          {/* Top-Left Back Button */}
          <div className="mb-4 lg:mb-6">
            <BackButton fallbackHref="/products" />
          </div>

          {/* Two-Column Layout: 50% Left Gallery | 50% Right Product Information */}
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 lg:gap-[50px]">
            {/* Left Column: Product Gallery */}
            <div>
              {media.length > 0 ? (
                <ProductGallery media={media} productName={product.name} />
              ) : (
                <div className="mx-auto flex aspect-square w-full max-w-[540px] items-center justify-center rounded-full border-[6px] border-white bg-[radial-gradient(circle_at_28%_35%,#FCE5F0_0%,#FFF7FB_46%,#EAF8DD_100%)] text-[#249E18]/30 shadow-[0_20px_55px_rgba(236,22,140,0.14)]">
                  <LeafIcon className="h-20 w-20" />
                </div>
              )}
            </div>

            {/* Right Column: Product Information & Purchase Actions */}
            <div className="flex flex-col gap-4">
              {/* Category & Availability Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                {product.category?.name && (
                  <span className="inline-flex items-center rounded-full bg-[#EAF8DD] px-4 py-1.5 text-xs font-bold text-[#249E18] sm:text-sm">
                    {product.category.name}
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold sm:text-sm ${
                    inStock
                      ? "bg-[#EAF8DD] text-[#249E18]"
                      : "bg-[#FCE5F0] text-[#EC168C]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      inStock ? "bg-[#249E18]" : "bg-[#EC168C]"
                    }`}
                  />
                  <span>{inStock ? "In Stock" : "Out of Stock"}</span>
                </span>
              </div>

              {/* Title */}
              <h1 className="text-[28px] font-extrabold leading-[1.2] tracking-tight text-[#171717] sm:text-[34px] lg:text-[38px]">
                {product.name}
              </h1>

              {/* Description */}
              <p className="max-w-[550px] text-base leading-[1.6] text-[#666666] lg:text-[18px]">
                {shortDesc}
              </p>

              {/* Rating Section */}
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 sm:h-[22px] sm:w-[22px] ${
                        hasRating && i < Math.round(rating)
                          ? "fill-[#F4B400] text-[#F4B400]"
                          : "fill-transparent text-[#D6D6D6]"
                      }`}
                      strokeWidth={1.8}
                    />
                  ))}
                </div>
                {hasRating ? (
                  <span className="text-sm font-bold text-[#171717] sm:text-base">
                    {rating > 0 ? rating.toFixed(1) : ""}{" "}
                    {reviewCount > 0 && (
                      <span className="font-medium text-[#777777]">
                        ({reviewCount.toLocaleString("en-IN")} Reviews)
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-sm font-medium text-[#777777]">
                    No reviews yet
                  </span>
                )}
              </div>

              {/* Price, Variant/Size, Quantity, Wishlist/Cart/Buy Now, Service Badges */}
              <ProductDetailActions product={product} />
            </div>
          </div>

          {/* Product Details Tabbed Section */}
          <ProductAccordion items={tabItems} />
        </div>
      </section>

      {/* Related Products Carousel */}
      <RelatedProducts products={related} categoryId={product.category?._id} />

      {/* Customer Reviews Section (dynamic product-specific backend data) */}
      <CustomerReviewsSection
        productSlug={product.slug}
        reviews={reviewSummary.reviews}
        averageRating={reviewSummary.averageRating}
        totalReviews={reviewSummary.totalReviews}
        distribution={reviewSummary.distribution}
      />

      <Footer settings={settings} />
    </div>
  );
}


function Tag({ label }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[#B8E59D] bg-[#EAF8DD] px-4 py-1.5 text-xs font-bold text-[#249E18] sm:text-sm">
      {label}
    </span>
  );
}