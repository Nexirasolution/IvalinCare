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
import RelatedProducts from "@/components/RelatedProducts";
import BackButton from "@/components/BackButton";
import { getSettings } from "@/lib/settings";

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

  const [related, settings] = await Promise.all([
    getRelatedProducts(product),
    getSettings(),
  ]);
  const media = (product.media?.length ? product.media : product.images) || [];

  const inStock = Number(product.stock) > 0;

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
          <p className="text-sm text-[#62666D]">
            Availability:{" "}
            <span className="font-semibold text-[#171923]">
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
            <p className="whitespace-pre-line leading-[1.75]">
              {product.benefits}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-1">
            {product.attributes?.handmade && <Tag label="Handmade with Care" />}
            {product.attributes?.natural && <Tag label="100% Natural" />}
            {product.attributes?.ecoFriendly && <Tag label="Eco-Friendly" />}
            {!product.benefits &&
              !product.attributes?.handmade &&
              !product.attributes?.natural &&
              !product.attributes?.ecoFriendly && (
                <p>
                  Formulated for gentle everyday care with carefully selected
                  ingredients.
                </p>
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
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F9FB] text-[#171923]">
      <Navbar settings={settings} />

      {/* Main Product Showcase Section */}
      <section className="bg-[#F8F9FB]">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-[4%] lg:py-10">
          {/* Top-Left Back Button */}
          <div className="mb-4 lg:mb-6">
            <BackButton fallbackHref="/products" />
          </div>

          {/* Two-Column Layout: Left Gallery | Right Product Information */}
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:gap-[48px]">
            {/* Left Column: Square Rectangular Product Gallery */}
            <div>
              {media.length > 0 ? (
                <ProductGallery media={media} productName={product.name} />
              ) : (
                <div className="mx-auto flex aspect-square w-full max-w-[560px] items-center justify-center rounded-[12px] border border-[#E5E7EB] bg-white p-4 text-[#43AE55]/30 shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
                  <LeafIcon className="h-20 w-20" />
                </div>
              )}
            </div>

            {/* Right Column: Product Information & Purchase Actions */}
            <div className="flex flex-col gap-4">
              {/* Category & Availability Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                {product.category?.name && (
                  <span className="inline-flex items-center rounded-[8px] border border-[#B8E59D]/60 bg-[#EAF8DD] px-3.5 py-1.5 text-xs font-semibold text-[#249E18] sm:text-sm">
                    {product.category.name}
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-xs font-semibold sm:text-sm ${
                    inStock
                      ? "bg-[#EAF8DD] text-[#249E18]"
                      : "bg-[#F3F4F6] text-[#60646C]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      inStock ? "bg-[#249E18]" : "bg-[#60646C]"
                    }`}
                  />
                  <span>{inStock ? "In Stock" : "Out of Stock"}</span>
                </span>
              </div>

              {/* Title */}
              <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[34px] lg:text-[38px]">
                {product.name}
              </h1>

              {/* Description */}
              <p className="max-w-[560px] text-[15px] leading-[1.7] text-[#737373] sm:text-[17px]">
                {shortDesc}
              </p>

              {/* Price, Variant/Size, Quantity, Cart/Buy Now, Trust Badges */}
              <ProductDetailActions product={product} />
            </div>
          </div>

          {/* Product Details Tabbed Section (Reviews tab removed per specification) */}
          <ProductAccordion items={tabItems} />
        </div>
      </section>

      {/* Related Products Section */}
      <RelatedProducts products={related} categoryId={product.category?._id} />

      <Footer settings={settings} />
    </div>
  );
}

function Tag({ label }) {
  return (
    <span className="inline-flex items-center rounded-[8px] border border-[#B8E59D] bg-[#EAF8DD] px-3.5 py-1.5 text-xs font-semibold text-[#43AE55] sm:text-sm">
      {label}
    </span>
  );
}
