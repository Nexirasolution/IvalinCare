"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallbackHref = "/products" }) {
  const router = useRouter();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EEEEEE] bg-white text-[#171717] shadow-[0_6px_18px_rgba(0,0,0,0.06)] transition duration-200 hover:-translate-x-0.5 hover:border-[#EC168C] hover:text-[#EC168C]"
    >
      <ArrowLeft className="h-5 w-5" strokeWidth={2} />
    </button>
  );
}
