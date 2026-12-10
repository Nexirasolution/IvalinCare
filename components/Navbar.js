"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Flower2,
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    isActive: (pathname) => pathname === "/",
  },
  {
    href: "/categories",
    label: "Category",
    icon: LayoutGrid,
    isActive: (pathname) => pathname.startsWith("/categories"),
  },
  {
    href: "/products",
    label: "Shop",
    icon: ShoppingBag,
    isActive: (pathname) => pathname.startsWith("/products"),
  },
  {
    href: "/about",
    label: "About Us",
    icon: Flower2,
    isActive: (pathname) => pathname === "/about",
  },
  {
    href: "/track-order",
    label: "Track Order",
    icon: Truck,
    isActive: (pathname) => pathname.startsWith("/track-order"),
  },
];

export default function Navbar({ settings }) {
  const { count, openDrawer } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const headerRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  const storeName = settings?.storeName || "Ivalincare";

  // Close mobile search when clicking/tapping anywhere outside the navbar or pressing Escape
  useEffect(() => {
    if (!searchOpen) return;

    const timer = setTimeout(() => {
      mobileSearchInputRef.current?.focus();
    }, 30);

    function handleOutsideClick(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen]);

  // Lock background scroll and close mobile drawer on Escape
  useEffect(() => {
    if (!open) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-[1000] w-full border-b border-[#EAECEF] bg-white shadow-[0_4px_18px_rgba(0,0,0,0.04)]"
      >
        {/* Primary Navigation Row */}
        <div className="mx-auto flex h-[68px] w-full items-center justify-between gap-3 px-[18px] md:h-[92px] md:gap-4 md:px-[28px] lg:gap-6 lg:px-[36px] xl:gap-8 xl:px-[50px]">
          {/* Far Left: Brand Logo */}
          <Link
            href="/"
            onClick={() => {
              setOpen(false);
              setSearchOpen(false);
            }}
            className="flex shrink-0 items-center overflow-visible"
            aria-label={`${storeName} Home`}
          >
            <img
              src="/images/logo.png"
              alt={storeName}
              className="-my-6 h-[108px] w-auto object-contain sm:-my-7 sm:h-[124px] lg:-my-9 lg:h-[156px]"
            />
          </Link>

          {/* Desktop & Tablet Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden h-[46px] shrink-0 items-center justify-between rounded-[11px] border border-[#E5E5E5] bg-white pl-3 pr-2 transition focus-within:border-[#43AE55] focus-within:ring-2 focus-within:ring-[#43AE55]/15 md:flex md:w-[195px] lg:h-[52px] lg:w-[290px] xl:w-[390px] 2xl:w-[460px]"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent px-1.5 text-[15px] text-[#555555] outline-none focus-visible:!outline-none placeholder:text-[#777777] lg:text-[17px] xl:text-[18px]"
            />
            <button
              type="submit"
              className="h-[34px] shrink-0 rounded-[8px] bg-[#43AE55] px-3.5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#369A48] lg:h-[36px] lg:px-4 lg:text-[16px]"
            >
              Search
            </button>
          </form>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center justify-center md:flex md:gap-3.5 lg:gap-6 xl:gap-10 2xl:gap-[52px]"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap text-[14px] font-medium transition-colors duration-200 lg:text-[16px] xl:text-[18px] 2xl:text-[19px] ${
                    active
                      ? "font-semibold text-[#43AE55]"
                      : "text-[#171717] hover:text-[#43AE55]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Far Right: Mobile Search Icon, Cart Icon & Mobile Menu Toggle */}
          <div className="flex shrink-0 items-center gap-3.5 sm:gap-4">
            {/* Mobile Search Icon Button (Beside Cart Icon) */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen((v) => !v);
              }}
              aria-label={searchOpen ? "Close search" : "Search products"}
              aria-expanded={searchOpen}
              className={`flex h-9 w-9 items-center justify-center rounded-[10px] transition-colors duration-200 md:hidden ${
                searchOpen
                  ? "bg-[#EAF8DD] text-[#43AE55]"
                  : "text-[#171717] hover:bg-[#F8F9FB] hover:text-[#43AE55]"
              }`}
            >
              <Search className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </button>

            {/* Cart Icon */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen(false);
                openDrawer();
              }}
              className="relative flex items-center justify-center text-[#171717] transition-colors duration-200 hover:text-[#43AE55]"
              aria-label="Open shopping cart"
            >
              <ShoppingCart
                className="h-[24px] w-[24px] xl:h-[27px] xl:w-[27px]"
                strokeWidth={1.7}
              />
              <span className="absolute -right-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#43AE55] px-1 text-[11px] font-bold leading-none text-white">
                {count}
              </span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setOpen(true);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E5] bg-white text-[#171923] transition-colors hover:border-[#4CAF50] hover:text-[#4CAF50] md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile Expandable Full-Width Search Row (opens on clicking mobile search icon) */}
        {searchOpen && (
          <div className="border-t border-[#F2F2F2] bg-white px-[18px] pb-3 pt-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.08)] md:hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="flex h-[44px] w-full items-center justify-between rounded-[11px] border border-[#E5E5E5] bg-white pl-3 pr-1.5 transition focus-within:border-[#43AE55] focus-within:ring-2 focus-within:ring-[#43AE55]/15"
            >
              <input
                ref={mobileSearchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-1 text-[15px] text-[#555555] outline-none focus-visible:!outline-none placeholder:text-[#777777]"
              />
              <button
                type="submit"
                className="h-[32px] shrink-0 rounded-[8px] bg-[#43AE55] px-3.5 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#369A48]"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Right-to-Left Sliding Navigation Drawer (80% width) */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-[1100] md:hidden ${
          open ? "pointer-events-auto visible" : "pointer-events-none invisible"
        }`}
      >
        {/* Semi-transparent dark backdrop */}
        <div
          onClick={() => setOpen(false)}
          className={`fixed inset-0 bg-black/45 transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Drawer Panel (80% width sliding from right to left) */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className={`fixed right-0 top-0 z-[1101] flex h-full w-[80%] max-w-[360px] flex-col bg-white shadow-[-10px_0_32px_rgba(0,0,0,0.18)] transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Drawer Header: Brand Logo + Close Icon */}
          <div className="flex items-center justify-between border-b border-[#EAECEF] px-5 py-3.5">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center overflow-visible"
              aria-label={`${storeName} Home`}
            >
              <img
                src="/images/logo.png"
                alt={storeName}
                className="-my-5 h-[96px] w-auto object-contain"
              />
            </Link>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#555555] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717]"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>

          {/* Drawer Navigation Links */}
          <nav
            aria-label="Mobile Navigation Links"
            className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-4"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-[10px] px-3.5 py-3 text-[16px] font-medium transition-colors ${
                    active
                      ? "bg-[#EAF8DD] font-semibold text-[#43AE55]"
                      : "text-[#171923] hover:bg-[#EAF8DD]/60 hover:text-[#43AE55]"
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active ? "text-[#43AE55]" : "text-[#62666D]"
                    }`}
                    strokeWidth={1.9}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
      </div>

      {/* Spacer matching fixed header height so content starts right below navbar */}
      <div aria-hidden="true" className="h-[68px] md:h-[92px]" />
    </>
  );
}
