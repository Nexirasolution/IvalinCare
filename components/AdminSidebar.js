"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "▤" },
  { href: "/admin/products", label: "Products", icon: "🛍" },
  { href: "/admin/categories", label: "Categories", icon: "☰" },
  { href: "/admin/banners", label: "Banners", icon: "🖼" },
  { href: "/admin/orders", label: "Orders", icon: "🧾" },
  { href: "/admin/inventory", label: "Inventory", icon: "📦" },
  { href: "/admin/reviews", label: "Reviews", icon: "⭐" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

export default function AdminSidebar({ open, setOpen }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50
          h-screen w-64
          bg-[#176B2B] text-white
          border-r border-[#E9E5DB]/20
          flex flex-col
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Mobile Close Button */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 lg:hidden">
          <h2 className="font-bold text-lg">Menu</h2>

          <button
            onClick={() => setOpen(false)}
            className="text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm">
            <Image
              src="/images/logo.png"
              alt="Ivalincare Logo"
              width={40}
              height={40}
              style={{ objectFit: "contain" }}
              className="h-full w-full object-contain"
            />
          </div>

          <div>
            <p className="font-display text-lg font-bold text-white">
              Ivalincare Admin
            </p>

            <p className="text-[10px] uppercase tracking-widest text-white/70">
              Skincare Store
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 px-3">
          {NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition
                  ${
                    active
                      ? "bg-[#43AE55] text-white shadow-sm"
                      : "text-white/85 hover:bg-white/10"
                  }`}
              >
                <span className="w-5 text-center">
                  {item.icon}
                </span>

                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white/85 transition hover:bg-white/10"
          >
            <span>⏻</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}