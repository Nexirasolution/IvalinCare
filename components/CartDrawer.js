"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { LeafIcon } from "./Icons";

export default function CartDrawer({ open, onClose }) {
  const { items, count, subtotal, updateQuantity, removeItem } = useCart();
  const router = useRouter();

  // Prevent background scrolling while drawer is open and support Escape key
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const taxAmount = 0;
  const totalAmount = subtotal + taxAmount;

  function handleProceedToCheckout() {
    onClose();
    router.push("/cart");
  }

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-[1100] transition-visibility duration-300 ${
        open ? "pointer-events-auto visible" : "pointer-events-none invisible"
      }`}
    >
      {/* Semi-transparent dark overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/45 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Right-side sliding drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Your Cart (${count})`}
        className={`fixed right-0 top-0 z-[1101] flex h-full w-[90%] max-w-[420px] flex-col bg-white shadow-[-10px_0_32px_rgba(0,0,0,0.16)] transition-transform duration-300 ease-out sm:w-[420px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4">
          <h2 className="text-[20px] font-bold tracking-tight text-[#171717]">
            Your Cart ({count})
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#171717] transition-colors hover:bg-[#F5F5F5]"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Scrollable Items List */}
        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F6F7] text-[#40AD63]">
                <ShoppingBag className="h-7 w-7" strokeWidth={1.8} />
              </div>
              <p className="mt-4 text-[16px] font-semibold text-[#171717]">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-[#777777]">
                Add items to your cart to view them here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEEEEE]">
              {items.map((item) => {
                const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);
                const maxStock = Number(item.stock || 0);
                const atMaxStock = maxStock > 0 && Number(item.quantity) >= maxStock;

                return (
                  <li key={item.productId} className="flex items-start gap-3.5 py-4">
                    {/* Small square thumbnail with light gray background */}
                    <Link
                      href={`/products/${item.slug || item.productId}`}
                      onClick={onClose}
                      className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#EEEEEE] bg-[#F5F6F7] p-1.5"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="68px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <LeafIcon className="h-6 w-6 text-[#40AD63]/40" />
                      )}
                    </Link>

                    {/* Item Details + Controls */}
                    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug || item.productId}`}
                          onClick={onClose}
                          className="line-clamp-2 text-[15px] font-semibold leading-snug text-[#171717] transition-colors hover:text-[#40AD63]"
                        >
                          {item.name}
                        </Link>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="mt-0.5 shrink-0 text-[#E53935] transition-colors hover:text-[#C62828]"
                        >
                          <Trash2 className="h-[17px] w-[17px]" strokeWidth={2} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        {/* Compact Minus | Quantity | Plus */}
                        <div className="inline-flex h-[34px] items-center rounded-[6px] border border-[#E2E4E7] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, Number(item.quantity) - 1)
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-full w-8 items-center justify-center text-[#171717] transition-colors hover:bg-[#F5F6F7]"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>

                          <span className="min-w-[28px] px-1 text-center text-[13px] font-medium tabular-nums text-[#171717]">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, Number(item.quantity) + 1)
                            }
                            disabled={atMaxStock}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-full w-8 items-center justify-center text-[#171717] transition-colors hover:bg-[#F5F6F7] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                        </div>

                        {/* Bold black price aligned right */}
                        <span className="text-[15px] font-bold tabular-nums text-[#171717]">
                          ₹ {lineTotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Sticky Bottom Footer */}
        <div className="border-t border-[#EEEEEE] bg-white px-5 py-4">
          <div className="space-y-2 text-[14px]">
            <div className="flex items-center justify-between text-[#171717]">
              <span>Subtotal</span>
              <span className="font-semibold tabular-nums">
                ₹ {subtotal.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex items-center justify-between text-[#171717]">
              <span>Tax</span>
              <span className="font-semibold tabular-nums">
                ₹ {taxAmount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1 text-[16px] font-bold text-[#171717]">
              <span>Total</span>
              <span className="tabular-nums">
                ₹ {totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="flex h-[48px] w-full items-center justify-center rounded-[10px] bg-[#40AD63] px-5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#359654]"
            >
              Proceed to Checkout
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex h-[48px] w-full items-center justify-center rounded-[10px] border border-[#40AD63] bg-white px-5 text-[15px] font-semibold text-[#40AD63] transition-colors duration-200 hover:bg-[#F3FBF5]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
