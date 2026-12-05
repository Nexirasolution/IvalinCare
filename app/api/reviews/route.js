import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Review from "@/models/Review";
import Order from "@/models/Order";
import { getAdminSession } from "@/lib/auth";
import { getProductReviewsSummary } from "@/lib/reviews";

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope");

    // Admin moderation listing
    if (scope === "admin") {
      const admin = await getAdminSession();
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
      }
      const statusFilter = searchParams.get("status") || "";
      const query = statusFilter ? { status: statusFilter } : {};
      const reviews = await Review.find(query)
        .populate("product", "name slug")
        .sort({ createdAt: -1 })
        .lean();
      return NextResponse.json({ reviews });
    }

    // Order review lookup for Track Order delivered items (matches verified phone + orderId)
    const orderId = searchParams.get("orderId");
    const phone = (searchParams.get("phone") || "").replace(/\D/g, "").slice(-10);
    if (orderId && phone.length === 10) {
      if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return NextResponse.json({ reviewedProductIds: [] });
      }
      const order = await Order.findById(orderId).select("customer.phone").lean();
      const orderPhone = String(order?.customer?.phone || "")
        .replace(/\D/g, "")
        .slice(-10);
      if (!order || orderPhone !== phone) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      const existing = await Review.find({ order: orderId })
        .select("product status rating")
        .lean();
      return NextResponse.json({
        reviewedProductIds: existing.map((r) => String(r.product)),
        orderReviews: existing,
      });
    }

    // Public approved product reviews & calculated stats
    const productId = searchParams.get("productId");
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: "Valid productId is required." },
        { status: 400 }
      );
    }

    const summary = await getProductReviewsSummary(productId);
    const limitParam = parseInt(searchParams.get("limit") || "0", 10);
    const reviews =
      limitParam > 0 ? summary.reviews.slice(0, limitParam) : summary.reviews;

    return NextResponse.json({
      reviews,
      averageRating: summary.averageRating,
      totalReviews: summary.totalReviews,
      distribution: summary.distribution,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const orderId = String(body.orderId || "").trim();
    const productId = String(body.productId || "").trim();
    const phoneDigits = String(body.phone || "")
      .replace(/\D/g, "")
      .slice(-10);
    const rating = Number(body.rating);
    const message = String(body.message || "").trim();

    if (
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return NextResponse.json(
        { error: "Valid order and product are required." },
        { status: 400 }
      );
    }

    if (phoneDigits.length !== 10) {
      return NextResponse.json(
        { error: "Valid 10-digit order phone number is required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!message || message.length < 5) {
      return NextResponse.json(
        { error: "Please share a review message (at least 5 characters)." },
        { status: 400 }
      );
    }

    // Eligibility check: matching customer order, delivered status, and product included in order
    const order = await Order.findById(orderId).lean();
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const orderPhoneDigits = String(order.customer?.phone || "")
      .replace(/\D/g, "")
      .slice(-10);
    if (orderPhoneDigits !== phoneDigits) {
      return NextResponse.json(
        { error: "You are not authorized to review this order." },
        { status: 403 }
      );
    }

    if (order.status !== "delivered") {
      return NextResponse.json(
        { error: "Reviews can only be submitted after delivery." },
        { status: 400 }
      );
    }

    const purchasedProduct = (order.items || []).some(
      (item) => String(item.product) === productId
    );
    if (!purchasedProduct) {
      return NextResponse.json(
        { error: "This product was not part of the delivered order." },
        { status: 400 }
      );
    }

    const existing = await Review.findOne({ order: order._id, product: productId });
    if (existing) {
      return NextResponse.json(
        { error: "You have already submitted a review for this product." },
        { status: 409 }
      );
    }

    const cleanImages = Array.isArray(body.images)
      ? body.images
          .filter((img) => img && typeof img.url === "string" && img.url.trim())
          .slice(0, 3)
          .map((img) => ({
            url: img.url.trim(),
            publicId: String(img.publicId || ""),
          }))
      : [];

    const review = await Review.create({
      product: productId,
      order: order._id,
      orderNumber: order.orderNumber || "",
      customerName: String(order.customer?.name || "Verified Customer").trim(),
      customerPhone: phoneDigits,
      rating: Math.round(rating),
      message,
      images: cleanImages,
      verifiedPurchase: true,
      status: "pending",
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "You have already reviewed this product for this order." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to submit review." },
      { status: 500 }
    );
  }
}
