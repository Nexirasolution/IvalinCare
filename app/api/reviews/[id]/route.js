import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Review from "@/models/Review";
import { getAdminSession } from "@/lib/auth";
import { syncProductRatingStats } from "@/lib/reviews";

export async function PUT(req, { params }) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const status = body.status;

    if (!["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid review status." }, { status: 400 });
    }

    const review = await Review.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    await syncProductRatingStats(review.product);
    return NextResponse.json({ review });
  } catch {
    return NextResponse.json(
      { error: "Failed to update review." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const review = await Review.findByIdAndDelete(id);
    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    await syncProductRatingStats(review.product);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete review." },
      { status: 500 }
    );
  }
}
