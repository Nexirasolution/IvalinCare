"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Menu } from "lucide-react";

export default function AdminLayout({ children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Don't show sidebar/header on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#FBF8EF] text-[#202020]">
      {/* Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-[#E9E5DB] bg-white px-4 shadow-sm lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => setOpen(true)}
            className="shrink-0 text-[#202020]"
            aria-label="Open menu"
          >
            <Menu size={26} />
          </button>

          <Image
            src="/images/logo.png"
            alt="Ivalincare Logo"
            width={34}
            height={34}
            style={{ objectFit: "contain" }}
            className="h-8 w-8 shrink-0 object-contain"
          />

          <h1 className="truncate text-lg font-bold text-[#168B20] sm:text-xl">
            Ivalincare Admin
          </h1>
        </div>
      </header>

      {/* Sidebar */}
      <AdminSidebar open={open} setOpen={setOpen} />

      {/* Main Content */}
      <main className="min-w-0 flex-1 min-h-screen w-full p-4 pt-20 lg:ml-64 lg:p-6 lg:pt-6">
        {children}
      </main>
    </div>
  );
}