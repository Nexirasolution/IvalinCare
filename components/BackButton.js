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
      className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#EAEAEA] bg-white text-[#171717] transition duration-200 hover:-translate-x-0.5 hover:border-[#43AE55] hover:text-[#43AE55]"
    >
      <ArrowLeft className="h-5 w-5" strokeWidth={2} />
    </button>
  );
}
