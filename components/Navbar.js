"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  Home,
  ShoppingBag,
  Flower2,
  Truck,
  Search,
  ShoppingCart,
  X,
  Menu,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    inactiveIconClass: "text-[#EC168C]",
    isActive: (pathname) => pathname === "/",
  },
  {
    href: "/products",
    label: "Shop",
    icon: ShoppingBag,
    inactiveIconClass: "text-[#171717]",
    isActive: (pathname) =>
      pathname?.startsWith("/products") || pathname?.startsWith("/categories"),
  },
  {
    href: "/about",
    label: "About",
    icon: Flower2,
    inactiveIconClass: "text-[#EC168C]",
    isActive: (pathname) => pathname?.startsWith("/about"),
  },
  {
    href: "/track-order",
    label: "Track Order",
    icon: Truck,
    inactiveIconClass: "text-[#EC168C]",
    isActive: (pathname) => pathname?.startsWith("/track-order"),
  },
];

export default function Navbar({ settings }) {
  const { count } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  const storeName = settings?.storeName || "Ivalincare";

  useEffect(() => {
    let scrollTimeout;
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      if (y <= 10) {
        setIsScrolling(false);
        if (scrollTimeout) clearTimeout(scrollTimeout);
        return;
      }

      setIsScrolling(true);
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false);
      }, 220);
    };

    setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, []);

  const isVisible = !isScrolling || open || searchOpen;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <>
      {/* Full-width flat-edge sticky header: hides while actively scrolling, reappears when scrolling stops */}
      <header
        className={`fixed inset-x-0 left-0 top-0 z-[1000] m-0 w-full max-w-none overflow-hidden rounded-none border-b border-[rgba(236,22,140,0.12)] transition-all duration-300 ease-out ${
          isVisible
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 pointer-events-none"
        } ${
          scrolled
            ? "bg-white/[0.97] shadow-[0_6px_25px_rgba(236,22,140,0.12)] backdrop-blur-[22px]"
            : "bg-white/[0.94] shadow-[0_8px_25px_rgba(236,22,140,0.08)] backdrop-blur-[20px]"
        }`}
      >
        {/* Subtle decorative pink & organic green waves behind navbar content */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 105"
            preserveAspectRatio="none"
            className="h-full w-full opacity-45"
          >
            <defs>
              <linearGradient id="navPinkWave" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#FFF1F7" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="navGreenAccent" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#86EFAC" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#36C928" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#A3E635" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Left soft organic pink gradient shape */}
            <path
              d="M0,0 L125,0 C82,26 60,64 46,105 L0,105 Z"
              fill="url(#navPinkWave)"
            />
            {/* Bottom-left subtle pink wave */}
            <path
              d="M0,88 C95,103 215,99 300,82 C340,74 374,90 410,105 L0,105 Z"
              fill="#FCE7F3"
              fillOpacity="0.55"
            />
            {/* Small organic green curved accent beneath the logo */}
            <path
              d="M210,101 C250,87 292,76 336,92 C356,99 368,102 380,105 C352,99 325,90 290,90 C262,90 235,96 210,101 Z"
              fill="url(#navGreenAccent)"
            />
          </svg>
        </div>

        {/* Full-Width Inner Flex Container (no max-width constraint) */}
        <div
          className={`relative z-10 m-0 flex w-full max-w-none items-center justify-between gap-4 px-[4.5%] transition-all duration-300 ease-out lg:gap-[30px] ${
            scrolled
              ? "h-[68px] md:h-[78px] lg:h-[85px]"
              : "h-[75px] md:h-[90px] lg:h-[105px]"
          }`}
        >
          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center"
            aria-label={storeName}
            onClick={() => setOpen(false)}
          >
            <Image
              src="/images/logo.png"
              alt={storeName}
              width={160}
              height={160}
              priority
              style={{ objectFit: "contain" }}
              className={`object-contain transition-all duration-300 ${
                scrolled
                  ? "-my-6 h-[105px] w-[105px] sm:h-[115px] sm:w-[115px] lg:h-[124px] lg:w-[124px]"
                  : "-my-7 h-[115px] w-[115px] sm:h-[128px] sm:w-[128px] lg:h-[144px] lg:w-[144px]"
              }`}
            />
          </Link>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center md:flex md:gap-4 lg:gap-6 xl:gap-[35px]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.isActive(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group inline-flex items-center gap-2 whitespace-nowrap bg-transparent px-1 py-2 font-semibold transition-colors duration-300 focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC168C]/50 lg:gap-2.5 lg:text-[15px] xl:text-[16px] ${
                    active
                      ? "text-[#EC168C]"
                      : "text-[#202020] hover:text-[#EC168C]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors duration-300 lg:h-5 lg:w-5 ${
                      active
                        ? "text-[#EC168C]"
                        : `${item.inactiveIconClass} group-hover:text-[#EC168C]`
                    }`}
                    strokeWidth={1.9}
                  />
                  <span className="relative inline-block pb-1">
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[#EC168C] transition-transform duration-300 ease-out ${
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                      }`}
                    />
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Divider + Search + Cart + Mobile/Tablet toggles */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3 lg:gap-5">
            {/* Thin vertical pink divider on desktop */}
            <span
              aria-hidden="true"
              className="hidden h-7 w-px shrink-0 bg-[#F4C9DF] lg:block lg:h-8"
            />

            {/* Desktop Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className={`hidden items-center gap-3 rounded-full border border-[#F0A5CA] bg-white px-5 transition-all duration-300 focus-within:border-[#EC168C] focus-within:shadow-[0_0_0_3px_rgba(236,22,140,0.08)] lg:flex lg:w-[270px] xl:w-[360px] ${
                scrolled ? "h-[46px]" : "h-[55px]"
              }`}
            >
              <button
                type="submit"
                aria-label="Submit search"
                className="flex shrink-0 items-center justify-center text-[#EC168C] transition hover:scale-105"
              >
                <Search className="h-5 w-5" strokeWidth={2.2} />
              </button>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products..."
                className="w-full bg-transparent text-[15px] text-[#171717] outline-none focus-visible:!outline-none placeholder:text-[#737373]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#737373] hover:bg-[#FCE7F3] hover:text-[#EC168C]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {/* Mobile & Tablet Search Toggle */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setOpen(false);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-[16px] border border-[#F0A5CA]/60 bg-[#FFF9FC] text-[#EC168C] transition hover:bg-[#FCE7F3] lg:hidden"
              aria-label="Toggle search"
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            {/* Cart Icon */}
            <Link
              href="/cart"
              className={`relative flex shrink-0 items-center justify-center bg-[#EAF8DD] text-[#171717] transition-all duration-300 hover:bg-[#dbf3c6] ${
                scrolled
                  ? "h-11 w-11 rounded-[16px] lg:h-[54px] lg:w-[54px] lg:rounded-[18px]"
                  : "h-11 w-11 rounded-[16px] md:h-12 md:w-12 md:rounded-[18px] lg:h-[65px] lg:w-[65px] lg:rounded-[22px]"
              }`}
              aria-label="View cart"
            >
              <ShoppingCart
                className="h-5 w-5 lg:h-[26px] lg:w-[26px]"
                strokeWidth={2}
              />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EC168C] px-1 text-[11px] font-bold leading-none text-white shadow-sm lg:h-6 lg:min-w-[24px] lg:px-1.5 lg:text-xs">
                  {count}
                </span>
              )}
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-[16px] border border-[#F0A5CA]/60 bg-[#FFF9FC] text-[#171717] transition hover:bg-[#FCE7F3] md:hidden"
              onClick={() => {
                setOpen((v) => !v);
                setSearchOpen(false);
              }}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? (
                <X className="h-5 w-5 text-[#EC168C]" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Expandable Search Drawer */}
        {searchOpen && (
          <div className="relative z-10 border-t border-[#FCE7F3] bg-white/95 px-[4.5%] py-3 lg:hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="flex h-12 items-center gap-2.5 rounded-full border border-[#F0A5CA] bg-white px-4 focus-within:border-[#EC168C]"
            >
              <button
                type="submit"
                aria-label="Submit search"
                className="shrink-0 text-[#EC168C]"
              >
                <Search className="h-4 w-4" strokeWidth={2.2} />
              </button>
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products..."
                className="w-full bg-transparent text-sm text-[#171717] outline-none focus-visible:!outline-none placeholder:text-[#737373]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-[#737373] hover:text-[#EC168C]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>
          </div>
        )}

        {/* Mobile Slide-Out / Dropdown Navigation Menu */}
        {open && (
          <nav
            aria-label="Mobile Navigation"
            className="relative z-10 flex flex-col gap-1.5 border-t border-[#FCE7F3] bg-white/95 px-[4.5%] py-3 md:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.isActive(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#EC168C] text-white shadow-[0_4px_12px_rgba(236,22,140,0.24)]"
                      : "text-[#171717] hover:bg-[#FFF1F7] hover:text-[#EC168C]"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${active ? "text-white" : item.inactiveIconClass}`}
                    strokeWidth={1.9}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      {/* Constant spacer matching initial header height so page content never jumps */}
      <div aria-hidden="true" className="h-[75px] md:h-[90px] lg:h-[105px]" />
    </>
  );
}
