"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, MessageCircle, Clock, Code } from "lucide-react";
import { FaInstagram, FaYoutube, FaFacebookF } from "react-icons/fa6";

export default function Footer({ settings: initialSettings }) {
  const [settings, setSettings] = useState(initialSettings || null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    } else {
      fetch("/api/settings")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.settings) setSettings(data.settings);
        })
        .catch(() => {});
    }
  }, [initialSettings]);

  useEffect(() => {
    fetch("/api/categories?activeOnly=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  const rawStoreName = settings?.storeName;
  const storeName =
    rawStoreName && rawStoreName !== "Queen Care Organics"
      ? rawStoreName
      : "Ivalincare";

  // Build social links strictly from backend settings — render only configured URLs
  const socialLinks = [
    settings?.instagram && {
      label: "Instagram",
      href: settings.instagram,
      Icon: FaInstagram,
    },
    settings?.youtube && {
      label: "YouTube",
      href: settings.youtube,
      Icon: FaYoutube,
    },
    settings?.facebook && {
      label: "Facebook",
      href: settings.facebook,
      Icon: FaFacebookF,
    },
  ].filter(Boolean);

  const whatsappDigits = settings?.whatsapp
    ? String(settings.whatsapp).replace(/\D/g, "")
    : "";

  const hasContactInfo = Boolean(
    settings?.address ||
      settings?.phone ||
      settings?.email ||
      whatsappDigits ||
      settings?.deliveryTime
  );

  return (
    <footer className="relative overflow-hidden border-t border-[#F4C9DF]/65 bg-gradient-to-b from-white via-[#FFF9FC] to-[#FCE8F1]/65 text-[#202020]">
      {/* Animated Light Pink, Light Green & White Footer Waves + Botanical Leaves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#EAF8DD]/55 blur-3xl" />
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-[#FCE8F1]/75 blur-3xl" />

        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute bottom-0 left-0 h-28 w-full sm:h-40"
        >
          <path
            d="M0,130 C280,55 600,185 940,115 C1170,68 1320,85 1440,120 L1440,240 L0,240 Z"
            fill="#EAF8DD"
            fillOpacity="0.65"
          />
          <path
            d="M0,170 C360,120 710,205 1060,150 C1235,122 1355,148 1440,165 L1440,240 L0,240 Z"
            fill="#FCE8F1"
            fillOpacity="0.72"
          />
          <path
            d="M0,205 C420,175 840,225 1440,190 L1440,240 L0,240 Z"
            fill="#FFFFFF"
            fillOpacity="0.7"
          />
        </svg>

        {/* Left & right swaying botanical leaves */}
        <svg
          viewBox="0 0 150 130"
          fill="none"
          className="animate-leaf-sway absolute -left-3 bottom-12 hidden w-24 sm:block lg:w-32"
        >
          <path
            d="M4,104 C20,56 60,30 112,32 C94,80 54,104 4,104 Z"
            fill="#86EFAC"
            fillOpacity="0.52"
          />
          <path
            d="M12,100 C46,76 76,54 106,36"
            stroke="#168B20"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>

        <svg
          viewBox="0 0 150 130"
          fill="none"
          className="animate-leaf-float absolute -right-3 top-6 hidden w-24 sm:block lg:w-32"
        >
          <path
            d="M144,18 C98,12 58,36 34,78 C84,84 124,60 144,18 Z"
            fill="#A7F3D0"
            fillOpacity="0.55"
          />
          <path
            d="M138,24 C102,44 70,62 40,76"
            stroke="#168B20"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] px-[5%] pt-8 sm:pt-14">
        <div className="grid grid-cols-1 gap-6 pb-6 sm:grid-cols-2 sm:gap-10 sm:pb-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column (larger logo matched cleanly to square PNG padding) */}
          <div className="flex flex-col items-center text-center sm:items-start sm:text-left lg:col-span-4">
            <Link href="/" aria-label={storeName} className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt={`${storeName} Logo`}
                width={220}
                height={220}
                style={{ objectFit: "contain" }}
                className="-my-6 h-[155px] w-[155px] shrink-0 object-contain sm:-my-8 sm:h-[185px] sm:w-[185px]"
              />
            </Link>

            {settings?.seoDescription && (
              <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-[#666666]">
                {settings.seoDescription}
              </p>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE8F1] text-[#EC168C] transition duration-200 hover:-translate-y-0.5 hover:bg-[#EC168C] hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Shop Categories Column (mobile: compact 2-column grid, desktop/tablet untouched) */}
          <div className="text-left lg:col-span-2 lg:border-l lg:border-[#F4C9DF]/65 lg:pl-7">
            <h3 className="text-[16px] font-semibold text-[#202020] sm:text-[17px]">Shop</h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-left text-[14px] text-[#666666] sm:mt-4 sm:block sm:space-y-2.5">
              <li>
                <Link href="/products" className="transition hover:text-[#168B20]">
                  All Products
                </Link>
              </li>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat._id}>
                  <Link
                    href={`/products?category=${cat._id}`}
                    className="transition hover:text-[#168B20]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Navigation Column (mobile: compact 2-column grid, desktop/tablet untouched) */}
          <div className="text-left lg:col-span-2 lg:border-l lg:border-[#F4C9DF]/65 lg:pl-7">
            <h3 className="text-[16px] font-semibold text-[#202020] sm:text-[17px]">Explore</h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-left text-[14px] text-[#666666] sm:mt-4 sm:block sm:space-y-2.5">
              <li>
                <Link href="/categories" className="transition hover:text-[#168B20]">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="transition hover:text-[#168B20]">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-[#168B20]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#168B20]">
                  About {storeName}
                </Link>
              </li>
            </ul>
          </div>

          {/* Backend-Driven Contact Column */}
          {hasContactInfo && (
            <div className="text-left lg:col-span-4 lg:border-l lg:border-[#F4C9DF]/65 lg:pl-7">
              <h3 className="text-[16px] font-semibold text-[#202020] sm:text-[17px]">Contact Us</h3>
              <ul className="mt-3 space-y-2 text-[14px] text-[#666666] sm:mt-4 sm:space-y-3">
                {settings?.address && (
                  <li className="flex items-start justify-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#168B20]" />
                    <span className="leading-relaxed">{settings.address}</span>
                  </li>
                )}

                {settings?.phone && (
                  <li className="flex items-center justify-start gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#168B20]" />
                    <a
                      href={`tel:${settings.phone}`}
                      className="transition hover:text-[#168B20]"
                    >
                      {settings.phone}
                    </a>
                  </li>
                )}

                {settings?.email && (
                  <li className="flex items-center justify-start gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#168B20]" />
                    <a
                      href={`mailto:${settings.email}`}
                      className="transition hover:text-[#168B20]"
                    >
                      {settings.email}
                    </a>
                  </li>
                )}

                {whatsappDigits && (
                  <li className="flex items-center justify-start gap-2.5">
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#168B20]" />
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-[#168B20]"
                    >
                      WhatsApp: {settings.whatsapp}
                    </a>
                  </li>
                )}

                {settings?.deliveryTime && (
                  <li className="flex items-center justify-start gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-[#168B20]" />
                    <span>Delivery: {settings.deliveryTime}</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-2.5 border-t border-[#F4C9DF]/70 py-4 text-center text-[14px] text-[#666666] sm:flex-row sm:gap-3 sm:py-6 sm:text-left">
          <p>
            © {new Date().getFullYear()} {storeName}. All Rights Reserved.
          </p>

          <p className="flex flex-wrap items-center justify-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-8 items-center justify-center rounded-md bg-[#FCE8F1] text-[#EC168C]"
            >
              <Code className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <span>
              Design and Developed by{" "}
              <a
                href="https://www.nexirasolution.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#EC168C] transition hover:underline"
              >
                Nexira Solution
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
