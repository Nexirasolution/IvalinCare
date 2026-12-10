"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/Footer";
import { LeafIcon } from "@/components/Icons";
import { useCart } from "@/context/CartContext";
import { INDIAN_STATES } from "@/lib/indianStates";
import {
  ShoppingCart,
  MapPin,
  Check,
  User,
  Phone,
  Mail,
  Building2,
  Map,
  Hash,
  CreditCard,
  Lock,
  Zap,
  ShieldCheck,
  Headset,
  ShoppingBag,
  Minus,
  Plus,
  X,
  Ticket,
  Shield,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

function normalizeIndianPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

function validateShipping(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Full name is required.";
  } else if (form.name.trim().length < 2) {
    errors.name = "Enter at least 2 characters.";
  }

  const phone = normalizeIndianPhone(form.phone);
  if (!form.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = "Enter a valid 10-digit Indian phone number.";
  }

  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!form.address.trim()) {
    errors.address = "Delivery address is required.";
  } else if (form.address.trim().length < 5) {
    errors.address = "Enter complete house no, street, and area.";
  }

  if (!form.city.trim()) {
    errors.city = "City is required.";
  }

  if (!form.state.trim()) {
    errors.state = "Please select a state.";
  }

  if (!form.pincode.trim()) {
    errors.pincode = "Pincode is required.";
  } else if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
    errors.pincode = "Enter a valid 6-digit Indian pincode.";
  }

  return errors;
}

function CheckoutHeader({ storeName, completed = false }) {
  return (
    <header className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-4 pt-5 pb-2 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-[40px] lg:pt-7">
      {/* Left: Brand Logo */}
      <Link
        href="/"
        aria-label={storeName}
        className="flex shrink-0 items-center justify-center md:justify-start"
      >
        <Image
          src="/images/logo.png"
          alt={storeName}
          width={210}
          height={210}
          priority
          style={{ objectFit: "contain" }}
          className="-my-8 h-[135px] w-[135px] object-contain sm:-my-10 sm:h-[170px] sm:w-[170px] lg:-my-12 lg:h-[210px] lg:w-[210px]"
        />
      </Link>

      {/* Center: Checkout Progress Indicator */}
      <nav
        aria-label="Checkout progress"
        className="mx-auto flex w-full max-w-md items-center justify-center md:mx-0 md:flex-1 md:max-w-lg"
      >
        {/* Step 1: Cart */}
        <Link href="/cart" className="group flex flex-col items-center gap-1.5 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#43AE55] text-white shadow-[0_6px_16px_rgba(67,174,85,0.25)] transition group-hover:scale-105 sm:h-11 sm:w-11">
            <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.1} />
          </span>
          <span className="text-xs font-semibold text-[#249E18] sm:text-sm">
            Cart
          </span>
        </Link>

        {/* Connector 1 -> 2 */}
        <div className="mx-2 -mt-6 h-[2px] flex-1 bg-[#43AE55] sm:mx-3" />

        {/* Step 2: Checkout */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#43AE55] text-white shadow-[0_6px_16px_rgba(67,174,85,0.28)] sm:h-11 sm:w-11 ${
              completed ? "" : "ring-4 ring-[#EAF8DD]"
            }`}
          >
            {completed ? (
              <Check className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.4} />
            ) : (
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.1} />
            )}
          </span>
          <span className="text-xs font-bold text-[#249E18] sm:text-sm">
            Checkout
          </span>
        </div>

        {/* Connector 2 -> 3 */}
        <div
          className={`mx-2 -mt-6 h-[2px] flex-1 sm:mx-3 ${
            completed ? "bg-[#249E18]" : "bg-[#DDDDDD]"
          }`}
        />

        {/* Step 3: Order Complete */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full text-white sm:h-11 sm:w-11 ${
              completed
                ? "bg-[#249E18] shadow-[0_6px_16px_rgba(36,158,24,0.28)] ring-4 ring-[#E9F8E1]"
                : "bg-[#BDBDBD]"
            }`}
          >
            <Check className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.4} />
          </span>
          <span
            className={`whitespace-nowrap text-xs font-semibold sm:text-sm ${
              completed ? "text-[#249E18]" : "text-[#777777]"
            }`}
          >
            Order Complete
          </span>
        </div>
      </nav>

      {/* Right spacer to balance centered stepper on desktop */}
      <div className="hidden md:block md:w-[170px] lg:w-[210px]" aria-hidden="true" />
    </header>
  );
}

function RazorpayWordmark() {
  return (
    <div className="inline-flex items-center gap-1.5 select-none" aria-label="Razorpay">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6 shrink-0"
        aria-hidden="true"
      >
        <path d="M14.5 2L7.5 14.5H12.2L9.5 22L18.5 8.5H13.5L14.5 2Z" fill="#3395FF" />
        <path d="M7.5 14.5L3.5 21H9.5L12.2 14.5H7.5Z" fill="#072654" />
      </svg>
      <span className="text-[22px] font-extrabold italic tracking-tight text-[#072654]">
        Razorpay
      </span>
    </div>
  );
}

export default function CheckoutPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart, hydrated } = useCart();
  const submittingRef = useRef(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
  });
  const [touched, setTouched] = useState({});
  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const [couponCode, setCouponCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState({ status: "idle", message: "" });

  const [settings, setSettings] = useState({
    shippingFee: 49,
    freeShipping: 999,
    stateShippingRates: [],
    storeName: "Ivalincare",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {});
  }, []);

  // Look up the fee for the selected state; fall back to the default fee
  // when that state has no override configured in Settings.
  const stateFee = useMemo(() => {
    const match = (settings.stateShippingRates || []).find(
      (r) => r.state?.trim().toLowerCase() === form.state?.trim().toLowerCase()
    );
    return match ? Number(match.fee) : Number(settings.shippingFee);
  }, [settings, form.state]);

  const shippingFee = subtotal >= Number(settings.freeShipping) ? 0 : stateFee;
  const total = subtotal + shippingFee;
  const totalItemsCount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [items]
  );

  const rawStoreName = settings?.storeName;
  const storeName =
    rawStoreName && rawStoreName !== "Queen Care Organics"
      ? rawStoreName
      : "Ivalincare";

  const fieldErrors = useMemo(() => validateShipping(form), [form]);
  const isShippingValid = Object.keys(fieldErrors).length === 0;

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (error) setError("");
  }

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  function showErrorFor(field) {
    return (touched[field] || submittedAttempt) && fieldErrors[field];
  }

  function handleApplyCoupon() {
    const trimmed = couponCode.trim();
    if (!trimmed) {
      setCouponFeedback({
        status: "error",
        message: "Please enter a coupon code.",
      });
      return;
    }
    setCouponFeedback({
      status: "error",
      message: "Invalid or expired coupon code.",
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current || loading) return;

    setSubmittedAttempt(true);
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!isShippingValid) {
      setError("Please complete all required shipping details accurately.");
      return;
    }

    if (!window.Razorpay) {
      setError("Payment gateway not loaded yet. Please try again.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      // Send customer + cart + shippingFee up front so the server can save
      // a PendingOrder against the Razorpay order id. That's what lets the
      // order still get created via the webhook even if this tab closes
      // before the payment success handler below ever runs.
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, customer: form, items, shippingFee }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || "Failed to start payment.");

      const rzpOrder = orderData.order;

      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: storeName,
        description: "Order Payment",
        order_id: rzpOrder.id,
        prefill: {
          name: form.name,
          contact: form.phone,
          email: form.email,
        },
        theme: { color: "#43AE55" },
        handler: async function (response) {
          // Fast path: if the browser is still here, verify + create the
          // order immediately for a snappy confirmation screen. If this
          // never fires (tab closed, app killed, etc.), the Razorpay
          // webhook creates the exact same order server-side instead.
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }

            setPlacedOrder(verifyData.order);
            clearCart();
          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
            submittingRef.current = false;
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            submittingRef.current = false;
          },
        },
      });

      rzp.on("payment.failed", function () {
        setError("Payment failed. Please try again.");
        setLoading(false);
        submittingRef.current = false;
      });

      rzp.open();
    } catch (err) {
      setError(err.message);
      setLoading(false);
      submittingRef.current = false;
    }
  }

  if (!hydrated) return null;

  if (placedOrder) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] text-[#171923]">
        <CheckoutHeader storeName={storeName} completed />

        <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="rounded-[24px] border border-[#E5E7EB] bg-white p-8 text-center shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-12">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18] shadow-sm">
              <Check className="h-8 w-8" strokeWidth={2.5} />
            </span>

            <h1 className="mt-6 text-3xl font-bold text-[#171717]">
              Order Placed Successfully!
            </h1>
            <p className="mt-3 text-base text-[#777777]">
              Thank you for choosing{" "}
              <span className="font-semibold text-[#249E18]">{storeName}</span>. Your
              order number is:
            </p>

            <div className="mx-auto mt-4 inline-flex items-center rounded-full bg-[#EAF8DD] px-6 py-2.5 text-xl font-extrabold text-[#249E18]">
              {placedOrder.orderNumber}
            </div>

            <p className="mt-4 text-sm text-[#777777]">
              Save this order number or use your phone number to track your delivery anytime.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/track-order"
                className="inline-flex h-[54px] items-center justify-center rounded-[12px] border border-[#43AE55] bg-white px-8 text-[15px] font-semibold text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white"
              >
                Track Order
              </Link>
              <Link
                href="/products"
                className="inline-flex h-[54px] items-center justify-center rounded-[12px] border border-[#43AE55] bg-[#43AE55] px-8 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </main>

        <Footer settings={settings} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#171923]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="relative overflow-x-hidden bg-[#F8F9FB]">

        <CheckoutHeader storeName={storeName} />

        <main className="relative z-10 mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-[40px] lg:py-8">
          {items.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-[24px] border border-[#E5E7EB] bg-white p-10 text-center shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF8DD] text-[#249E18]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h1 className="mt-5 text-2xl font-bold text-[#171717]">
                Your cart is empty
              </h1>
              <p className="mt-2 text-sm text-[#777777]">
                Add your favorite skincare essentials before proceeding to checkout.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-flex h-[54px] items-center justify-center gap-2 rounded-[12px] border border-[#43AE55] bg-[#43AE55] px-8 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48]"
              >
                <span>Shop Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 gap-[22px] lg:grid-cols-[65fr_35fr] lg:items-start lg:gap-[25px]"
            >
              {/* LEFT TOP (Mobile order 1): Shipping Details Card */}
              <section
                aria-labelledby="shipping-details-heading"
                className="order-1 rounded-[24px] border border-[#E5E7EB] bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-[30px] lg:col-start-1 lg:row-start-1"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                    <MapPin className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                  <h1
                    id="shipping-details-heading"
                    className="text-2xl font-bold text-[#171717] sm:text-[28px]"
                  >
                    Shipping Details
                  </h1>
                </div>

                <div className="mt-6 space-y-4">
                  {/* Row 1: Full Name + Phone Number */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField
                      label="Full Name"
                      required
                      icon={User}
                      type="text"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(v) => update("name", v)}
                      onBlur={() => markTouched("name")}
                      error={showErrorFor("name")}
                    />
                    <InputField
                      label="Phone Number"
                      required
                      icon={Phone}
                      type="tel"
                      placeholder="Enter phone number"
                      value={form.phone}
                      onChange={(v) => update("phone", v)}
                      onBlur={() => markTouched("phone")}
                      error={showErrorFor("phone")}
                    />
                  </div>

                  {/* Row 2: Email Address + Address */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField
                      label="Email Address"
                      icon={Mail}
                      type="email"
                      placeholder="Enter email address"
                      value={form.email}
                      onChange={(v) => update("email", v)}
                      onBlur={() => markTouched("email")}
                      error={showErrorFor("email")}
                    />
                    <InputField
                      label="Address"
                      required
                      icon={MapPin}
                      type="text"
                      placeholder="House no, street, area"
                      value={form.address}
                      onChange={(v) => update("address", v)}
                      onBlur={() => markTouched("address")}
                      error={showErrorFor("address")}
                    />
                  </div>

                  {/* Row 3: City + State + Pincode */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <InputField
                      label="City"
                      required
                      icon={Building2}
                      type="text"
                      placeholder="Select city"
                      value={form.city}
                      onChange={(v) => update("city", v)}
                      onBlur={() => markTouched("city")}
                      error={showErrorFor("city")}
                    />

                    <StateSelectField
                      value={form.state}
                      onChange={(val) => update("state", val)}
                      onBlur={() => markTouched("state")}
                      error={showErrorFor("state")}
                      states={INDIAN_STATES}
                    />

                    <InputField
                      label="Pincode"
                      required
                      icon={Hash}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter pincode"
                      value={form.pincode}
                      onChange={(v) => update("pincode", v.replace(/\D/g, "").slice(0, 6))}
                      onBlur={() => markTouched("pincode")}
                      error={showErrorFor("pincode")}
                    />
                  </div>
                </div>
              </section>

              {/* RIGHT COLUMN (Mobile order 2): Sticky Order Summary Card */}
              <aside
                aria-labelledby="order-summary-heading"
                className="order-2 rounded-[24px] border border-[#E5E7EB] bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-[25px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                    <ShoppingBag className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                  <h2
                    id="order-summary-heading"
                    className="text-2xl font-bold text-[#171717] sm:text-[28px]"
                  >
                    Order Summary
                  </h2>
                </div>

                {/* Cart Items List */}
                <div className="mt-5 divide-y divide-[#E5E7EB]">
                  {items.map((item) => {
                    const lineTotal = Number(item.price) * Number(item.quantity);
                    const atMaxStock =
                      item.stock > 0 && Number(item.quantity) >= Number(item.stock);

                    return (
                      <div
                        key={item.productId}
                        className="flex items-start gap-3.5 py-4 first:pt-1"
                      >
                        {/* Thumbnail */}
                        <div className="relative flex h-[78px] w-[78px] shrink-0 items-center justify-center overflow-hidden rounded-[15px] bg-[#F8F9FB] p-2 sm:h-[90px] sm:w-[90px]">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="90px"
                              className="object-contain p-1.5"
                            />
                          ) : (
                            <LeafIcon className="h-8 w-8 text-[#43AE55]/40" />
                          )}
                        </div>

                        {/* Item Details & Quantity */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#171717] sm:text-[15px]">
                                {item.name}
                              </h3>
                              {item.unit && (
                                <p className="mt-0.5 text-xs text-[#777777] sm:text-sm">
                                  {item.unit}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.productId)}
                              aria-label={`Remove ${item.name}`}
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#777777] transition hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                            >
                              <X className="h-4 w-4" strokeWidth={2.1} />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            {/* Quantity Stepper */}
                            <div className="inline-flex items-center gap-2 rounded-[12px] border border-[#E5E5E5] bg-white px-2 py-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.productId, item.quantity - 1)
                                }
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#EAF8DD] hover:text-[#43AE55]"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
                              </button>
                              <span className="min-w-[20px] text-center text-sm font-bold tabular-nums text-[#171717]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.productId, item.quantity + 1)
                                }
                                disabled={atMaxStock}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full text-[#171717] transition hover:bg-[#EAF8DD] hover:text-[#43AE55] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                              </button>
                            </div>

                            {/* Line Item Price */}
                            <span className="text-base font-extrabold tabular-nums text-[#249E18] sm:text-lg">
                              ₹{lineTotal.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Section */}
                <div className="mt-4 border-t border-[#E5E7EB] pt-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                      <Ticket className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value);
                        if (couponFeedback.status !== "idle") {
                          setCouponFeedback({ status: "idle", message: "" });
                        }
                      }}
                      placeholder="Enter coupon code"
                      aria-label="Coupon code"
                      className="h-[48px] min-w-0 flex-1 rounded-[12px] border border-[#E5E5E5] bg-white px-4 py-3 text-sm text-[#171717] outline-none focus-visible:!outline-none placeholder:text-[#A3A3A3] transition focus:border-[#43AE55] focus:ring-2 focus:ring-[#43AE55]/15"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="h-[48px] shrink-0 rounded-[12px] border border-[#43AE55] bg-white px-5 text-sm font-semibold text-[#43AE55] transition-colors duration-200 hover:bg-[#43AE55] hover:text-white"
                    >
                      Apply
                    </button>
                  </div>

                  {couponFeedback.message && (
                    <p
                      className={`mt-2 text-xs font-medium ${
                        couponFeedback.status === "error"
                          ? "text-[#DC2626]"
                          : "text-[#249E18]"
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="mt-5 space-y-2.5 border-t border-[#E5E7EB] pt-4 text-sm sm:text-[15px]">
                  <div className="flex items-center justify-between text-[#171717]">
                    <span className="text-[#555555]">
                      Subtotal ({totalItemsCount}{" "}
                      {totalItemsCount === 1 ? "item" : "items"})
                    </span>
                    <span className="font-bold tabular-nums">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#171717]">
                    <span className="text-[#555555]">
                      Delivery Charges ({form.state || "Standard"})
                    </span>
                    {shippingFee === 0 ? (
                      <span className="font-bold text-[#249E18]">Free</span>
                    ) : (
                      <span className="font-bold tabular-nums">
                        ₹{shippingFee.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Total Amount */}
                <div className="mt-4 flex items-center justify-between rounded-[16px] bg-[#EAF8DD] px-4 py-3.5">
                  <span className="text-base font-bold text-[#202020] sm:text-[17px]">
                    Total Amount
                  </span>
                  <span className="text-xl font-bold tabular-nums text-[#168B20] sm:text-[22px]">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Inline checkout/payment error message */}
                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] sm:text-sm"
                  >
                    {error}
                  </div>
                )}

                {/* Pay with Razorpay CTA */}
                <button
                  type="submit"
                  disabled={loading || (submittedAttempt && !isShippingValid)}
                  className="mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#43AE55] bg-[#43AE55] px-6 text-[16px] font-semibold text-white transition-colors duration-200 hover:border-[#369A48] hover:bg-[#369A48] disabled:cursor-not-allowed disabled:border-[#EAEAEA] disabled:bg-[#D1D5DB]"
                >
                  <Shield className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  <span>{loading ? "Processing payment..." : "Pay with Razorpay"}</span>
                  {!loading && <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />}
                </button>
              </aside>

              {/* LEFT BOTTOM (Mobile order 3): Pay Online Card */}
              <section
                aria-labelledby="pay-online-heading"
                className="order-3 rounded-[24px] border border-[#E5E7EB] bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.04)] sm:p-[30px] lg:col-start-1 lg:row-start-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                      <CreditCard className="h-5 w-5" strokeWidth={2.1} />
                    </span>
                    <h2
                      id="pay-online-heading"
                      className="text-2xl font-bold text-[#171717] sm:text-[28px]"
                    >
                      Pay Online
                    </h2>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8E1] px-4 py-1.5 text-xs font-bold text-[#216A19] sm:text-sm">
                    <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                    <span>Secured by Razorpay</span>
                  </span>
                </div>

                {/* Inner Green Razorpay Information Panel */}
                <div className="mt-5 rounded-[20px] border-[1.5px] border-[#43AE55] bg-[#F4FBF2] p-5 sm:p-[30px]">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.45fr_1fr_1fr_1fr] md:items-center">
                    {/* Part 1: Razorpay Brand & Description */}
                    <div className="md:border-r md:border-[#CFE8CC] md:pr-6">
                      <RazorpayWordmark />
                      <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                        Complete your payment securely with Razorpay
                      </p>
                    </div>

                    {/* Feature 1: Instant Payment */}
                    <div className="flex items-center gap-3 md:flex-col md:items-center md:text-center md:gap-2">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                        <Zap className="h-5 w-5" strokeWidth={2.1} />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#171717]">Instant</p>
                        <p className="text-xs text-[#777777]">Payment</p>
                      </div>
                    </div>

                    {/* Feature 2: Bank-Grade Security */}
                    <div className="flex items-center gap-3 md:flex-col md:items-center md:text-center md:gap-2">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                        <ShieldCheck className="h-5 w-5" strokeWidth={2.1} />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#171717]">Bank-Grade</p>
                        <p className="text-xs text-[#777777]">Security</p>
                      </div>
                    </div>

                    {/* Feature 3: 24/7 Support */}
                    <div className="flex items-center gap-3 md:flex-col md:items-center md:text-center md:gap-2">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF8DD] text-[#249E18]">
                        <Headset className="h-5 w-5" strokeWidth={2.1} />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#171717]">24/7</p>
                        <p className="text-xs text-[#777777]">Support</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </form>
          )}
        </main>
      </div>

      <Footer settings={settings} />
    </div>
  );
}

function InputField({
  label,
  required = false,
  icon: Icon,
  type = "text",
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  inputMode,
  maxLength,
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-[#171717]">
        {label} {required && <span className="text-[#43AE55]">*</span>}
      </label>
      <div
        className={`flex h-[48px] items-center gap-2.5 rounded-[12px] border bg-white px-4 transition ${
          error
            ? "border-[#DC2626] ring-2 ring-[#DC2626]/15"
            : "border-[#E5E5E5] focus-within:border-[#43AE55] focus-within:ring-2 focus-within:ring-[#43AE55]/15"
        }`}
      >
        {Icon && (
          <Icon className="h-[18px] w-[18px] shrink-0 text-[#43AE55]" strokeWidth={1.9} />
        )}
        <input
          required={required}
          type={type}
          inputMode={inputMode}
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-full min-w-0 bg-transparent text-sm text-[#171717] outline-none focus-visible:!outline-none placeholder:text-[#A3A3A3]"
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-[#DC2626]">{error}</p>}
    </div>
  );
}

function StateSelectField({ value, onChange, onBlur, error, states = [] }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        onBlur?.();
      }
    }
    function handleKey(e) {
      if (e.key === "Escape") {
        setOpen(false);
        onBlur?.();
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onBlur]);

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1.5 block text-sm font-semibold text-[#171717]">
        State <span className="text-[#43AE55]">*</span>
      </label>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="State"
        className={`flex h-[48px] w-full items-center justify-between gap-2.5 rounded-[12px] border bg-white px-4 text-left text-sm transition ${
          error
            ? "border-[#DC2626] ring-2 ring-[#DC2626]/15"
            : open
            ? "border-[#43AE55] ring-2 ring-[#43AE55]/15"
            : "border-[#E5E5E5] hover:border-[#43AE55]/60"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Map
            className="h-[18px] w-[18px] shrink-0 text-[#43AE55]"
            strokeWidth={1.9}
          />
          <span
            className={`truncate ${
              value ? "text-[#171717]" : "text-[#A3A3A3]"
            }`}
          >
            {value || "Select state"}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#737373] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Select state"
          className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-[260px] w-full overflow-y-auto rounded-[12px] border border-[#EAEAEA] bg-white p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.09)]"
        >
          {states.map((stateName) => {
            const selected = value === stateName;
            return (
              <li key={stateName} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(stateName);
                    setOpen(false);
                    onBlur?.();
                  }}
                  className={`flex w-full items-center justify-between rounded-[8px] px-3.5 py-2.5 text-left text-sm transition-colors ${
                    selected
                      ? "bg-[#EAF8DD] font-semibold text-[#43AE55]"
                      : "text-[#171717] hover:bg-[#F5F9F4] hover:text-[#43AE55]"
                  }`}
                >
                  <span>{stateName}</span>
                  {selected && (
                    <Check className="h-4 w-4 shrink-0 text-[#43AE55]" strokeWidth={2.5} />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && <p className="mt-1 text-xs font-medium text-[#DC2626]">{error}</p>}
    </div>
  );
}
