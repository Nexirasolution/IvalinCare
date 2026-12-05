"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LeafIcon } from "@/components/Icons";
import {
  Home,
  ChevronRight,
  Phone,
  FileText,
  Truck,
  Loader2,
  Check,
  Package,
  MapPin,
  CreditCard,
  Calendar,
  ExternalLink,
  AlertCircle,
  Star,
  Camera,
  X,
} from "lucide-react";

const STATUS_STEPS = ["pending", "confirmed", "packed", "shipped", "delivered"];
const STATUS_LABELS = {
  pending: "Order Placed",
  confirmed: "Order Confirmed",
  packed: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function ParcelIllustration() {
  return (
    <div className="relative mx-auto flex w-full max-w-[300px] items-center justify-center sm:max-w-[380px] lg:max-w-[420px]">
      <svg
        viewBox="0 0 460 320"
        fill="none"
        className="track-float h-auto w-full select-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="parcelAura" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#FCE7F2" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#FDF2F8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFF9FC" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="boxTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5D3A9" />
            <stop offset="100%" stopColor="#E6B985" />
          </linearGradient>
          <linearGradient id="boxFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ECC28E" />
            <stop offset="100%" stopColor="#DCA56B" />
          </linearGradient>
          <linearGradient id="boxSide" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D79E65" />
            <stop offset="100%" stopColor="#C1844B" />
          </linearGradient>
          <linearGradient id="pinPink" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FF48A5" />
            <stop offset="100%" stopColor="#EC168C" />
          </linearGradient>
          <linearGradient id="leafGreenL" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#159B20" />
            <stop offset="60%" stopColor="#58D62C" />
            <stop offset="100%" stopColor="#B8F25A" />
          </linearGradient>
          <linearGradient id="leafGreenR" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#159B20" />
            <stop offset="60%" stopColor="#58D62C" />
            <stop offset="100%" stopColor="#B8F25A" />
          </linearGradient>
          <filter id="softShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#EC168C" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Soft Pink Organic Blob Behind Parcel */}
        <path
          d="M92,188 C62,138 104,76 176,72 C244,68 332,54 368,108 C406,164 366,246 286,262 C206,278 122,238 92,188 Z"
          fill="url(#parcelAura)"
        />

        {/* Ground Shadow Under Parcel */}
        <ellipse cx="230" cy="264" rx="115" ry="14" fill="#E8C6D8" fillOpacity="0.45" />

        {/* Left Botanical Leaves */}
        <g>
          <path
            d="M150,248 C118,224 98,196 96,158 C126,174 146,204 150,248 Z"
            fill="url(#leafGreenL)"
          />
          <path
            d="M148,242 C128,214 114,190 100,164"
            stroke="#ECFCCB"
            strokeWidth="1.8"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
          <path
            d="M144,252 C110,242 84,224 68,196 C100,198 126,216 144,252 Z"
            fill="#4ADE80"
            opacity="0.88"
          />
        </g>

        {/* Right Botanical Leaves */}
        <g>
          <path
            d="M312,248 C344,224 364,196 366,158 C336,174 316,204 312,248 Z"
            fill="url(#leafGreenR)"
          />
          <path
            d="M314,242 C334,214 348,190 362,164"
            stroke="#ECFCCB"
            strokeWidth="1.8"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
          <path
            d="M318,252 C352,242 378,224 394,196 C362,198 336,216 318,252 Z"
            fill="#4ADE80"
            opacity="0.88"
          />
        </g>

        {/* 3D Cardboard Delivery Box */}
        <g filter="url(#softShadow)">
          {/* Top Face */}
          <polygon points="142,134 252,112 320,136 220,162" fill="url(#boxTop)" />
          {/* Front Face */}
          <polygon points="142,134 220,162 220,256 142,226" fill="url(#boxFront)" />
          {/* Right Side Face */}
          <polygon points="220,162 320,136 320,228 220,256" fill="url(#boxSide)" />

          {/* Flap Seam Line on Top */}
          <line
            x1="181"
            y1="148"
            x2="286"
            y2="124"
            stroke="#C78A4F"
            strokeWidth="1.5"
            strokeOpacity="0.6"
          />

          {/* Pink Packing Ribbon Across Top and Front */}
          <polygon
            points="170,128 196,123 268,149 242,156"
            fill="#F472B6"
            opacity="0.92"
          />
          <polygon
            points="168,143 196,153 196,184 182,175 168,174"
            fill="#EC168C"
          />

          {/* Barcode Sticker on Front Face */}
          <g transform="translate(192, 224) skewY(18)">
            <rect x="0" y="0" width="22" height="14" rx="2" fill="#FFFFFF" />
            <rect x="3" y="3" width="1.5" height="8" fill="#333333" />
            <rect x="6" y="3" width="1" height="8" fill="#333333" />
            <rect x="8.5" y="3" width="2" height="8" fill="#333333" />
            <rect x="12" y="3" width="1" height="8" fill="#333333" />
            <rect x="14.5" y="3" width="1.5" height="8" fill="#333333" />
            <rect x="17.5" y="3" width="1.5" height="8" fill="#333333" />
          </g>

          {/* Ivalincare Brand Mark on Right/Front Side */}
          <g transform="translate(234, 198) skewY(-15)">
            <text
              x="0"
              y="0"
              fill="#159B20"
              fontFamily="Georgia, serif"
              fontStyle="italic"
              fontWeight="bold"
              fontSize="16"
            >
              Ivalin
              <tspan fill="#EC168C">care</tspan>
            </text>
          </g>
        </g>

        {/* Pink Sparkle / Motion Lines */}
        <g stroke="#F472B6" strokeWidth="3" strokeLinecap="round">
          <line x1="158" y1="68" x2="144" y2="56" />
          <line x1="176" y1="54" x2="170" y2="38" />
          <line x1="148" y1="88" x2="132" y2="86" />
        </g>

        {/* Pink 3D Location Pin on Top */}
        <g filter="url(#softShadow)">
          <path
            d="M231,26 C206,26 186,46 186,71 C186,102 222,134 228,140 C230,142 232,142 234,140 C240,134 276,102 276,71 C276,46 256,26 231,26 Z"
            fill="url(#pinPink)"
          />
          <circle cx="231" cy="70" r="18" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
}

export default function TrackOrderPage() {
  const [phone, setPhone] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const [reviewedMap, setReviewedMap] = useState({});
  const [activeReviewTarget, setActiveReviewTarget] = useState(null); // { orderId, productId, productName }
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewImage, setReviewImage] = useState(null);
  const [reviewUploading, setReviewUploading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        setSettings(data.settings || null);
      } catch (err) {
        console.error("Failed to load settings", err);
      }
    }
    loadSettings();
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setOrders(null);

    const normalizedDigits = phone.replace(/\D/g, "").slice(-10);
    if (normalizedDigits.length !== 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({ phone: normalizedDigits });
      if (orderNumber.trim()) params.set("orderNumber", orderNumber.trim());
      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            "No orders found. Please check your phone number or order number."
        );
      }
      const loadedOrders = data.orders || [];
      setOrders(loadedOrders);

      // Load existing review status for delivered orders
      const delivered = loadedOrders.filter((o) => o.status === "delivered");
      if (delivered.length > 0) {
        const statusEntries = await Promise.all(
          delivered.map(async (ord) => {
            try {
              const r = await fetch(
                `/api/reviews?orderId=${encodeURIComponent(ord._id)}&phone=${encodeURIComponent(
                  normalizedDigits
                )}`
              );
              const d = r.ok ? await r.json() : null;
              return [ord._id, d?.reviewedProductIds || []];
            } catch {
              return [ord._id, []];
            }
          })
        );
        const nextMap = {};
        for (const [oid, ids] of statusEntries) {
          for (const pid of ids) {
            nextMap[`${oid}:${pid}`] = true;
          }
        }
        setReviewedMap(nextMap);
      } else {
        setReviewedMap({});
      }
    } catch (err) {
      setError(
        err.message ||
          "No orders found. Please check your phone number or order number."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleReviewImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReviewUploading(true);
    setReviewFeedback({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "ivalin-reviews");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Failed to upload photo.");
      }
      setReviewImage({ url: data.url, publicId: data.publicId || "" });
    } catch (err) {
      setReviewFeedback({ type: "error", text: err.message || "Photo upload failed." });
    } finally {
      setReviewUploading(false);
    }
  }

  async function handleSubmitOrderReview(e) {
    e.preventDefault();
    if (!activeReviewTarget) return;
    setReviewSubmitting(true);
    setReviewFeedback({ type: "", text: "" });
    try {
      const normalizedDigits = phone.replace(/\D/g, "").slice(-10);
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeReviewTarget.orderId,
          productId: activeReviewTarget.productId,
          phone: normalizedDigits,
          rating: reviewRating,
          message: reviewMessage,
          images: reviewImage ? [reviewImage] : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit review.");
      }
      setReviewedMap((prev) => ({
        ...prev,
        [`${activeReviewTarget.orderId}:${activeReviewTarget.productId}`]: true,
      }));
      setReviewFeedback({
        type: "success",
        text: "Review submitted! It will appear on the product page after approval.",
      });
      setActiveReviewTarget(null);
      setReviewRating(5);
      setReviewMessage("");
      setReviewImage(null);
    } catch (err) {
      setReviewFeedback({ type: "error", text: err.message || "Review failed." });
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9FC] text-[#171717]">
      <style>{`
        @keyframes trackFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes trackFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        .track-fade-1 { animation: trackFadeUp 0.45s ease-out both; }
        .track-fade-2 { animation: trackFadeUp 0.55s ease-out 0.08s both; }
        .track-float { animation: trackFloat 4.5s ease-in-out infinite; }
      `}</style>

      <Navbar settings={settings} />

      <main className="relative flex-1 overflow-hidden px-[5%] pb-[60px] pt-[30px]">
        {/* Top subtle pink radial glow & bottom flowing pastel pink waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="absolute -top-24 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-[#FCE7F2]/50 blur-3xl" />

          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-20 w-full sm:h-28"
          >
            <path
              d="M0,115 C320,55 680,150 1040,95 C1240,65 1350,55 1440,85 L1440,160 L0,160 Z"
              fill="#FCE8F1"
              fillOpacity="0.65"
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-[1360px]">
          {/* Top-Left Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-3 text-sm font-medium sm:text-base"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#EC168C] transition hover:opacity-80"
            >
              <Home className="h-4 w-4" strokeWidth={2.2} />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-4 w-4 text-[#999999]" />
            <span className="font-medium text-[#171717]">Track Order</span>
          </nav>

          {/* Centered Header */}
          <div className="track-fade-1 mt-7 flex flex-col items-center text-center sm:mt-10">
            <div className="flex w-full max-w-xl items-center justify-center gap-4">
              <span className="h-[1.5px] flex-1 bg-[#EC168C]/45" />
              <span className="shrink-0 text-xs font-semibold uppercase tracking-[3px] text-[#EC168C] sm:text-[13px]">
                ORDER STATUS
              </span>
              <span className="h-[1.5px] flex-1 bg-[#EC168C]/45" />
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-2 sm:mt-3">
              <h1 className="font-display text-3xl font-bold italic leading-[1.1] tracking-tight sm:text-4xl lg:text-[46px]">
                <span className="text-[#168B20]">Track Your</span>{" "}
                <span className="text-[#EC168C]">Order</span>
              </h1>

              {/* Small green botanical leaf beside Order */}
              <svg
                aria-hidden="true"
                viewBox="0 0 44 38"
                fill="none"
                className="-mt-6 h-7 w-8 shrink-0 sm:-mt-9 sm:h-9 sm:w-10"
              >
                <defs>
                  <linearGradient id="trackLeafAccent" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#159B20" />
                    <stop offset="100%" stopColor="#A3E635" />
                  </linearGradient>
                </defs>
                <path
                  d="M4,32 C8,12 22,4 40,6 C32,24 18,30 4,32 Z"
                  fill="url(#trackLeafAccent)"
                />
                <path
                  d="M6,30 C16,21 26,14 36,8"
                  stroke="#ECFCCB"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeOpacity="0.7"
                />
              </svg>
            </div>

            <p className="mt-2.5 max-w-2xl text-sm text-[#666666] sm:text-[16px]">
              Enter the phone number used while placing your order.
            </p>
          </div>

          {/* Horizontal Tracking Form */}
          <form
            onSubmit={handleSearch}
            noValidate
            className="track-fade-2 mx-auto mt-8 flex w-full max-w-[1130px] flex-col items-stretch gap-3.5 sm:mt-[50px] md:flex-row md:items-center lg:gap-[18px]"
          >
            {/* 10-Digit Phone Input */}
            <div className="flex h-[54px] w-full shrink-0 items-center gap-3 rounded-full border border-[#F0A5CA] bg-white px-5 shadow-[0_6px_18px_rgba(236,22,140,0.05)] transition focus-within:border-[#EC168C] focus-within:shadow-[0_0_0_4px_rgba(236,22,140,0.08)] md:w-auto md:flex-1 lg:h-[58px] lg:px-6">
              <Phone
                className="h-5 w-5 shrink-0 text-[#EC168C]"
                strokeWidth={2}
              />
              <input
                type="tel"
                inputMode="tel"
                required
                placeholder="10-digit phone number"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError("");
                }}
                aria-label="10-digit phone number"
                className="w-full min-w-0 bg-transparent text-[15px] text-[#202020] outline-none focus-visible:!outline-none placeholder:text-[#666666] sm:text-[16px]"
              />
            </div>

            {/* Order Number Input (optional) */}
            <div className="flex h-[54px] w-full shrink-0 items-center gap-3 rounded-full border border-[#F0A5CA] bg-white px-5 shadow-[0_6px_18px_rgba(236,22,140,0.05)] transition focus-within:border-[#EC168C] focus-within:shadow-[0_0_0_4px_rgba(236,22,140,0.08)] md:w-auto md:flex-1 lg:h-[58px] lg:px-6">
              <FileText
                className="h-5 w-5 shrink-0 text-[#EC168C]"
                strokeWidth={2}
              />
              <input
                type="text"
                placeholder="Order number (optional)"
                value={orderNumber}
                onChange={(e) => {
                  setOrderNumber(e.target.value);
                  if (error) setError("");
                }}
                aria-label="Order number (optional)"
                className="w-full min-w-0 bg-transparent text-[15px] text-[#202020] outline-none focus-visible:!outline-none placeholder:text-[#666666] sm:text-[16px]"
              />
            </div>

            {/* Track Button */}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-[54px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#4CAF50] px-7 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(22,139,32,0.22)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#168B20] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0 md:w-[175px] lg:h-[58px] lg:w-[200px] lg:text-[16px]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin lg:h-6 lg:w-6" />
                  <span>Tracking...</span>
                </>
              ) : (
                <>
                  <Truck className="h-5 w-5 lg:h-7 lg:w-7" strokeWidth={2.1} />
                  <span>Track</span>
                </>
              )}
            </button>
          </form>

          {/* Error / Validation Alert */}
          {error && (
            <div
              role="alert"
              className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2.5 rounded-2xl border border-[#F2B5D1] bg-white px-5 py-3.5 text-center text-sm font-semibold text-[#EC168C] shadow-sm sm:text-base"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Tracking Results from Backend */}
          {orders && orders.length > 0 && (
            <div className="mx-auto mt-10 max-w-5xl space-y-6">
              {orders.map((order) => {
                const currentIdx = STATUS_STEPS.indexOf(order.status);
                const isCancelled = order.status === "cancelled";

                return (
                  <article
                    key={order._id}
                    className="rounded-[26px] border border-[#F2B5D1]/60 bg-white p-5 shadow-[0_10px_28px_rgba(236,22,140,0.07)] sm:p-8"
                  >
                    {/* Order Header Row */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4EAF0] pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-xl font-extrabold text-[#171717] sm:text-2xl">
                            {order.orderNumber}
                          </h2>
                          <span
                            className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold ${
                              isCancelled
                                ? "bg-[#FCE7F2] text-[#EC168C]"
                                : "bg-[#EAF8DD] text-[#159B20]"
                            }`}
                          >
                            {STATUS_LABELS[order.status] || order.status}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#666666] sm:text-sm">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-[#EC168C]" />
                            Placed on{" "}
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>

                          {settings?.deliveryTime && !isCancelled && (
                            <span className="inline-flex items-center gap-1.5">
                              <Truck className="h-4 w-4 text-[#159B20]" />
                              Estimated Delivery: {settings.deliveryTime}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-start sm:items-end">
                        <span className="text-xs font-medium text-[#666666]">
                          Order Total
                        </span>
                        <span className="text-2xl font-extrabold text-[#EC168C] tabular-nums">
                          ₹{Number(order.total || 0).toLocaleString("en-IN")}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold">
                          <CreditCard className="h-3.5 w-3.5 text-[#159B20]" />
                          <span className="text-[#666666]">
                            {order.paymentMethod || "Online"} ·
                          </span>
                          <span
                            className={
                              order.paymentStatus === "paid"
                                ? "text-[#159B20]"
                                : order.paymentStatus === "failed"
                                ? "text-[#EC168C]"
                                : "text-[#B99A28]"
                            }
                          >
                            {(order.paymentStatus || "pending").toUpperCase()}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Tracking Timeline */}
                    {!isCancelled ? (
                      <div className="py-6">
                        {/* Desktop Horizontal Timeline */}
                        <div className="hidden md:flex md:items-start md:justify-between">
                          {STATUS_STEPS.map((step, idx) => {
                            const isCompleted = idx < currentIdx || (order.status === "delivered" && idx === currentIdx);
                            const isActive = idx === currentIdx && order.status !== "delivered";
                            const historyMatch = (order.statusHistory || []).find(
                              (h) => h.status === step
                            );

                            return (
                              <div
                                key={step}
                                className="flex flex-1 flex-col items-center text-center"
                              >
                                <div className="flex w-full items-center">
                                  {idx !== 0 && (
                                    <div
                                      className={`h-[3px] flex-1 transition-colors ${
                                        idx <= currentIdx
                                          ? "bg-[#159B20]"
                                          : "bg-[#D9D9D9]"
                                      }`}
                                    />
                                  )}

                                  <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                                      isCompleted
                                        ? "bg-[#159B20] text-white shadow-sm"
                                        : isActive
                                        ? "bg-[#EC168C] text-white ring-4 ring-[#FCE7F2]"
                                        : "bg-[#D9D9D9] text-white"
                                    }`}
                                  >
                                    {isCompleted ? (
                                      <Check className="h-5 w-5" strokeWidth={2.5} />
                                    ) : (
                                      idx + 1
                                    )}
                                  </span>

                                  {idx !== STATUS_STEPS.length - 1 && (
                                    <div
                                      className={`h-[3px] flex-1 transition-colors ${
                                        idx < currentIdx
                                          ? "bg-[#159B20]"
                                          : "bg-[#D9D9D9]"
                                      }`}
                                    />
                                  )}
                                </div>

                                <span
                                  className={`mt-2.5 text-xs font-bold ${
                                    isActive
                                      ? "text-[#EC168C]"
                                      : isCompleted
                                      ? "text-[#159B20]"
                                      : "text-[#777777]"
                                  }`}
                                >
                                  {STATUS_LABELS[step]}
                                </span>

                                {historyMatch?.at && (
                                  <span className="mt-0.5 text-[11px] text-[#888888]">
                                    {new Date(historyMatch.at).toLocaleDateString(
                                      "en-IN",
                                      { day: "numeric", month: "short" }
                                    )}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Mobile Vertical Timeline */}
                        <div className="space-y-4 md:hidden">
                          {STATUS_STEPS.map((step, idx) => {
                            const isCompleted =
                              idx < currentIdx ||
                              (order.status === "delivered" && idx === currentIdx);
                            const isActive =
                              idx === currentIdx && order.status !== "delivered";
                            return (
                              <div key={step} className="flex items-center gap-3.5">
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                    isCompleted
                                      ? "bg-[#159B20] text-white"
                                      : isActive
                                      ? "bg-[#EC168C] text-white ring-4 ring-[#FCE7F2]"
                                      : "bg-[#D9D9D9] text-white"
                                  }`}
                                >
                                  {isCompleted ? (
                                    <Check className="h-4 w-4" strokeWidth={2.5} />
                                  ) : (
                                    idx + 1
                                  )}
                                </span>
                                <span
                                  className={`text-sm font-bold ${
                                    isActive
                                      ? "text-[#EC168C]"
                                      : isCompleted
                                      ? "text-[#159B20]"
                                      : "text-[#777777]"
                                  }`}
                                >
                                  {STATUS_LABELS[step]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="my-5 rounded-2xl border border-[#F2B5D1] bg-[#FCE7F2]/50 p-4">
                        <p className="text-sm font-bold text-[#EC168C]">
                          This order was cancelled.
                        </p>
                        {order.cancellation?.reason && (
                          <p className="mt-1 text-sm text-[#171717]">
                            <span className="font-semibold">Reason:</span>{" "}
                            {order.cancellation.reason}
                          </p>
                        )}
                        {order.cancellation?.cancelledAt && (
                          <p className="mt-1 text-xs text-[#666666]">
                            Cancelled on{" "}
                            {new Date(
                              order.cancellation.cancelledAt
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Refund Banner (if refunded) */}
                    {order.refund?.status === "refunded" && (
                      <div className="mb-5 rounded-2xl border border-[#B8E59D] bg-[#EAF8DD]/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#159B20]">
                          Refund Initiated
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#171717]">
                          ₹{order.refund.amount} refund initiated
                        </p>
                        {order.refund.method && (
                          <p className="mt-0.5 text-xs text-[#555555]">
                            Method: {order.refund.method}
                          </p>
                        )}
                        {order.refund.method === "Razorpay" && (
                          <p className="mt-1 text-xs text-[#666666]">
                            Refunds to your original payment method usually reflect
                            within 5–7 business days.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Courier Tracking Box */}
                    {(order.tracking?.courier || order.tracking?.trackingNumber) && (
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F2B5D1]/60 bg-[#FFF9FC] p-4">
                        <div className="space-y-1 text-sm">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#EC168C]">
                            Shipment Tracking
                          </p>
                          {order.tracking.courier && (
                            <p className="text-[#171717]">
                              <span className="font-semibold">Courier:</span>{" "}
                              {order.tracking.courier}
                            </p>
                          )}
                          {order.tracking.trackingNumber && (
                            <p className="text-[#171717]">
                              <span className="font-semibold">Tracking No:</span>{" "}
                              {order.tracking.trackingNumber}
                            </p>
                          )}
                        </div>
                        {order.tracking.trackingUrl && (
                          <a
                            href={order.tracking.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#159B20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#117D1A]"
                          >
                            <span>Track Shipment</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}

                    {/* Product Details & Shipping Address Grid */}
                    <div className="grid grid-cols-1 gap-6 border-t border-[#F4EAF0] pt-5 md:grid-cols-[1.4fr_1fr]">
                      {/* Product Items */}
                      <div>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#171717]">
                          <Package className="h-4 w-4 text-[#EC168C]" />
                          <span>Order Items</span>
                        </h3>
                        <div className="space-y-3">
                          {(order.items || []).map((item, i) => {
                            const pid = item.product ? String(item.product) : "";
                            const reviewKey = `${order._id}:${pid}`;
                            const alreadyReviewed = Boolean(reviewedMap[reviewKey]);
                            const isFormOpen =
                              activeReviewTarget?.orderId === order._id &&
                              activeReviewTarget?.productId === pid;
                            const canReview =
                              order.status === "delivered" && Boolean(pid);

                            return (
                              <div
                                key={i}
                                className="rounded-2xl border border-[#F3EBF0] bg-[#FFFCFD] p-3"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex min-w-0 items-center gap-3">
                                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FCE7F2]/60 p-1">
                                      {item.image ? (
                                        <Image
                                          src={item.image}
                                          alt={item.name}
                                          fill
                                          sizes="56px"
                                          className="object-contain p-1"
                                        />
                                      ) : (
                                        <LeafIcon className="h-6 w-6 text-[#159B20]/40" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-bold text-[#171717]">
                                        {item.name}
                                      </p>
                                      <p className="text-xs text-[#666666]">
                                        Qty: {item.quantity}
                                        {item.unit ? ` · ${item.unit}` : ""}
                                      </p>

                                      {canReview && (
                                        <div className="mt-1.5">
                                          {alreadyReviewed ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF8DD] px-2.5 py-0.5 text-[11px] font-semibold text-[#159B20]">
                                              <Check className="h-3 w-3" strokeWidth={2.5} />
                                              <span>Reviewed</span>
                                            </span>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setReviewFeedback({ type: "", text: "" });
                                                setReviewRating(5);
                                                setReviewMessage("");
                                                setReviewImage(null);
                                                setActiveReviewTarget(
                                                  isFormOpen
                                                    ? null
                                                    : {
                                                        orderId: order._id,
                                                        productId: pid,
                                                        productName: item.name,
                                                      }
                                                );
                                              }}
                                              className="inline-flex items-center gap-1 rounded-full border border-[#159B20]/40 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#159B20] transition hover:bg-[#EAF8DD]"
                                            >
                                              <Star className="h-3 w-3 fill-[#F4B400] text-[#F4B400]" />
                                              <span>{isFormOpen ? "Cancel" : "Write Review"}</span>
                                            </button>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <span className="shrink-0 text-sm font-extrabold text-[#159B20] tabular-nums">
                                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                  </span>
                                </div>

                                {isFormOpen && (
                                  <form
                                    onSubmit={handleSubmitOrderReview}
                                    className="mt-3 space-y-3 border-t border-[#F2E9EE] pt-3"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-[#171717]">
                                        Rate {item.name}:
                                      </span>
                                      <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <button
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewRating(star)}
                                            aria-label={`Rate ${star} stars`}
                                            className="p-0.5 transition hover:scale-110"
                                          >
                                            <Star
                                              className={`h-5 w-5 ${
                                                star <= reviewRating
                                                  ? "fill-[#F4B400] text-[#F4B400]"
                                                  : "text-[#D6D6D6]"
                                              }`}
                                            />
                                          </button>
                                        ))}
                                      </div>
                                    </div>

                                    <textarea
                                      rows={3}
                                      required
                                      placeholder="Share your experience with this product..."
                                      value={reviewMessage}
                                      onChange={(e) => setReviewMessage(e.target.value)}
                                      className="w-full rounded-xl border border-[#F0A5CA]/70 bg-white px-3 py-2 text-xs text-[#171717] outline-none focus:border-[#EC168C] sm:text-sm"
                                    />

                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#555555] hover:border-[#EC168C] hover:text-[#EC168C]">
                                          <Camera className="h-3.5 w-3.5" />
                                          <span>
                                            {reviewUploading ? "Uploading..." : "Add Photo"}
                                          </span>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleReviewImageUpload}
                                            disabled={reviewUploading}
                                            className="hidden"
                                          />
                                        </label>

                                        {reviewImage?.url && (
                                          <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-[#F2B5D1]">
                                            <Image
                                              src={reviewImage.url}
                                              alt="Review attachment"
                                              fill
                                              sizes="36px"
                                              className="object-cover"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => setReviewImage(null)}
                                              aria-label="Remove photo"
                                              className="absolute right-0 top-0 rounded-bl bg-black/60 p-0.5 text-white"
                                            >
                                              <X className="h-2.5 w-2.5" />
                                            </button>
                                          </div>
                                        )}
                                      </div>

                                      <button
                                        type="submit"
                                        disabled={reviewSubmitting || reviewUploading}
                                        className="rounded-full bg-[#159B20] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#117D1A] disabled:opacity-60"
                                      >
                                        {reviewSubmitting ? "Submitting..." : "Submit Review"}
                                      </button>
                                    </div>

                                    {reviewFeedback.text && (
                                      <p
                                        className={`text-xs font-medium ${
                                          reviewFeedback.type === "error"
                                            ? "text-[#EC168C]"
                                            : "text-[#159B20]"
                                        }`}
                                      >
                                        {reviewFeedback.text}
                                      </p>
                                    )}
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {reviewFeedback.text && !activeReviewTarget && (
                          <p
                            className={`mt-2.5 text-xs font-semibold ${
                              reviewFeedback.type === "error"
                                ? "text-[#EC168C]"
                                : "text-[#159B20]"
                            }`}
                          >
                            {reviewFeedback.text}
                          </p>
                        )}
                      </div>

                      {/* Shipping Address */}
                      <div className="rounded-2xl border border-[#F3EBF0] bg-[#FFFCFD] p-4">
                        <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#171717]">
                          <MapPin className="h-4 w-4 text-[#EC168C]" />
                          <span>Shipping Address</span>
                        </h3>
                        <div className="space-y-1 text-sm text-[#555555]">
                          <p className="font-bold text-[#171717]">
                            {order.customer?.name}
                          </p>
                          <p>{order.customer?.address}</p>
                          <p>
                            {order.customer?.city}
                            {order.customer?.state ? `, ${order.customer.state}` : ""}{" "}
                            {order.customer?.pincode ? `- ${order.customer.pincode}` : ""}
                          </p>
                          {order.customer?.phone && (
                            <p className="pt-1 text-xs font-semibold text-[#171717]">
                              Phone: {order.customer.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Empty State Illustration (shown before search or when no orders exist) */}
          {(!orders || orders.length === 0) && (
            <div className="mt-10 flex flex-col items-center text-center sm:mt-[55px]">
              <ParcelIllustration />
              <p className="mt-3 text-base font-medium text-[#666666] sm:mt-4 sm:text-[18px]">
                Your order history will appear here.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
