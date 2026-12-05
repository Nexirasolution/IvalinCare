import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Review from "@/models/Review";
import Product from "@/models/Product";

export function buildReviewStats(approvedReviews = []) {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const rev of approvedReviews) {
    const r = Math.min(5, Math.max(1, Math.round(Number(rev.rating || 0))));
    counts[r] = (counts[r] || 0) + 1;
    sum += Number(rev.rating || 0);
  }

  const totalReviews = approvedReviews.length;
  const averageRating =
    totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0;

  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = counts[stars] || 0;
    const percentage =
      totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { stars, count, percentage };
  });

  return {
    averageRating,
    totalReviews,
    distribution,
  };
}

export async function getProductReviewsSummary(productId) {
  await connectDB();
  if (!productId || !mongoose.Types.ObjectId.isValid(String(productId))) {
    return {
      reviews: [],
      ...buildReviewStats([]),
    };
  }

  const docs = await Review.find({
    product: productId,
    status: "approved",
  })
    .select("customerName customerAvatar rating message images verifiedPurchase createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const reviews = JSON.parse(JSON.stringify(docs));
  const stats = buildReviewStats(reviews);

  return {
    reviews,
    ...stats,
  };
}

export async function syncProductRatingStats(productId) {
  await connectDB();
  if (!productId || !mongoose.Types.ObjectId.isValid(String(productId))) return;

  const approved = await Review.find({
    product: productId,
    status: "approved",
  })
    .select("rating")
    .lean();

  const { averageRating, totalReviews } = buildReviewStats(approved);
  await Product.findByIdAndUpdate(productId, {
    rating: averageRating,
    reviewCount: totalReviews,
  });
}
