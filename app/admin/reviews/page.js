"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, X, Trash2, Star } from "lucide-react";

const STATUS_BADGE = {
  pending: "bg-[#FCE8F1] text-[#EC168C]",
  approved: "bg-[#EAF8DD] text-[#168B20]",
  rejected: "bg-gray-100 text-[#666666]",
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filter ? `&status=${encodeURIComponent(filter)}` : "";
      const res = await fetch(`/api/reviews?scope=admin${qs}`);
      const data = await res.json();
      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function updateStatus(id, status) {
    setBusyId(id);
    try {
      await fetch(`/api/reviews/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await loadReviews();
    } finally {
      setBusyId("");
    }
  }

  async function deleteReview(id) {
    setBusyId(id);
    try {
      await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      await loadReviews();
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#168B20]">
            Customer Reviews
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Moderate verified customer product reviews before publishing.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ["", "All"],
            ["pending", "Pending"],
            ["approved", "Approved"],
            ["rejected", "Rejected"],
          ].map(([key, label]) => (
            <button
              key={key || "all"}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                filter === key
                  ? "border-[#4CAF50] bg-[#4CAF50] text-white"
                  : "border-[#E9E5DB] bg-white text-[#202020] hover:border-[#4CAF50]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-[#666666]">
            Loading reviews...
          </p>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl2 border border-[#E9E5DB] bg-white p-8 text-center text-sm text-[#666666] shadow-card">
            No customer reviews found.
          </div>
        ) : (
          reviews.map((rev) => (
            <article
              key={rev._id}
              className="rounded-xl2 border border-[#E9E5DB] bg-white p-5 shadow-card"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-[#202020]">
                      {rev.customerName}
                    </span>
                    <span className="text-xs text-[#666666]">
                      ({rev.customerPhone})
                    </span>
                    {rev.orderNumber && (
                      <span className="rounded-full bg-[#FBF8EF] px-2.5 py-0.5 text-xs font-medium text-[#202020]">
                        Order {rev.orderNumber}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_BADGE[rev.status] || "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {rev.status}
                    </span>
                  </div>

                  {rev.product?.name && (
                    <p className="text-xs font-semibold text-[#168B20]">
                      Product: {rev.product.name}
                    </p>
                  )}

                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating
                            ? "fill-[#F4B400] text-[#F4B400]"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-sm text-[#202020]">{rev.message}</p>

                  {rev.images?.[0]?.url && (
                    <div className="relative mt-2 h-20 w-24 overflow-hidden rounded-xl border border-[#E9E5DB]">
                      <Image
                        src={rev.images[0].url}
                        alt="Review photo"
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {rev.status !== "approved" && (
                    <button
                      type="button"
                      disabled={busyId === rev._id}
                      onClick={() => updateStatus(rev._id, "approved")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#4CAF50] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#168B20] disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {rev.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={busyId === rev._id}
                      onClick={() => updateStatus(rev._id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E9E5DB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#666666] transition hover:border-[#EC168C] hover:text-[#EC168C] disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busyId === rev._id}
                    onClick={() => deleteReview(rev._id)}
                    aria-label="Delete review"
                    className="inline-flex items-center gap-1 rounded-full border border-[#E9E5DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#EC168C] transition hover:bg-[#FCE8F1] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
