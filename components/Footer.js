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
    <footer className="relative w-full overflow-hidden border-t border-[#E5E7EB] bg-white text-[#62666D]">
      {/* Subtle Light Green Decorative Corner Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#EAF8DD]/65 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#EAF8DD]/60 blur-3xl"
      />

      {/* Main Footer Columns */}
      <div className="relative z-10 mx-auto w-full max-w-[1760px] px-[20px] py-[32px] md:px-[28px] md:py-[45px] lg:px-[52px] lg:py-[65px]">
        <div className="grid grid-cols-1 items-start gap-y-[30px] md:grid-cols-2 md:gap-x-[30px] md:gap-y-[35px] lg:grid-cols-4 lg:gap-[55px]">
          {/* Column 1: Brand Info & Social Links */}
          <div className="flex flex-col items-start text-left">
            <Link href="/" aria-label={storeName} className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt={`${storeName} Logo`}
                width={180}
                height={180}
                className="-my-4 h-auto w-[155px] shrink-0 bg-transparent object-contain md:w-[180px]"
              />
            </Link>

            {settings?.seoDescription && (
              <p className="mt-5 max-w-sm text-[15px] leading-[1.6] text-[#62666D] lg:text-[17px]">
                {settings.seoDescription}
              </p>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-[16px]">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-[#F8F9FB] text-[#217A3A] transition-colors duration-200 hover:border-[#43AE55] hover:bg-[#EAF8DD] hover:text-[#176B2B]"
                  >
                    <Icon className="h-[19px] w-[19px]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links / Shop Categories */}
          <div className="text-left">
            <h3 className="mb-3 text-[19px] font-bold text-[#171923] lg:mb-4 lg:text-[21px]">
              Shop
            </h3>
            <ul className="flex flex-col text-[15px] leading-[2.3] text-[#62666D] lg:text-[17px]">
              <li>
                <Link
                  href="/products"
                  className="transition-colors duration-200 hover:text-[#43AE55]"
                >
                  All Products
                </Link>
              </li>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat._id}>
                  <Link
                    href={`/products?category=${cat._id}`}
                    className="transition-colors duration-200 hover:text-[#43AE55]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Explore / Customer Service */}
          <div className="text-left">
            <h3 className="mb-3 text-[19px] font-bold text-[#171923] lg:mb-4 lg:text-[21px]">
              Customer Service
            </h3>
            <ul className="flex flex-col text-[15px] leading-[2.3] text-[#62666D] lg:text-[17px]">
              <li>
                <Link
                  href="/categories"
                  className="transition-colors duration-200 hover:text-[#43AE55]"
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="transition-colors duration-200 hover:text-[#43AE55]"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="transition-colors duration-200 hover:text-[#43AE55]"
                >
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors duration-200 hover:text-[#43AE55]"
                >
                  About {storeName}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          {hasContactInfo && (
            <div className="text-left">
              <h3 className="mb-3 text-[19px] font-bold text-[#171923] lg:mb-4 lg:text-[21px]">
                Contact Us
              </h3>
              <ul className="flex flex-col gap-[17px] text-[15px] text-[#62666D] lg:text-[17px]">
                {settings?.address && (
                  <li className="flex items-start gap-[12px]">
                    <MapPin className="mt-1 h-[20px] w-[20px] shrink-0 text-[#43AE55]" />
                    <span className="leading-relaxed">{settings.address}</span>
                  </li>
                )}

                {settings?.phone && (
                  <li className="flex items-center gap-[12px]">
                    <Phone className="h-[20px] w-[20px] shrink-0 text-[#43AE55]" />
                    <a
                      href={`tel:${settings.phone}`}
                      className="transition-colors duration-200 hover:text-[#43AE55]"
                    >
                      {settings.phone}
                    </a>
                  </li>
                )}

                {settings?.email && (
                  <li className="flex items-center gap-[12px]">
                    <Mail className="h-[20px] w-[20px] shrink-0 text-[#43AE55]" />
                    <a
                      href={`mailto:${settings.email}`}
                      className="break-all transition-colors duration-200 hover:text-[#43AE55]"
                    >
                      {settings.email}
                    </a>
                  </li>
                )}

                {whatsappDigits && (
                  <li className="flex items-center gap-[12px]">
                    <MessageCircle className="h-[20px] w-[20px] shrink-0 text-[#43AE55]" />
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors duration-200 hover:text-[#43AE55]"
                    >
                      WhatsApp: {settings.whatsapp}
                    </a>
                  </li>
                )}

                {settings?.deliveryTime && (
                  <li className="flex items-center gap-[12px]">
                    <Clock className="h-[20px] w-[20px] shrink-0 text-[#43AE55]" />
                    <span>Delivery: {settings.deliveryTime}</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Copyright & Credit Bar */}
      <div className="relative z-10 border-t border-[#E5E7EB] bg-[#F8F9FB] px-[20px] py-[20px] md:px-[28px] lg:px-[52px] lg:py-[23px]">
        <div className="mx-auto flex w-full max-w-[1760px] flex-col items-start justify-between gap-[12px] text-[14px] text-[#62666D] sm:flex-row sm:items-center lg:text-[15px]">
          <p>
            © {new Date().getFullYear()} {storeName}. All Rights Reserved.
          </p>

          <p className="flex flex-wrap items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#EAF8DD] text-[#217A3A]"
            >
              <Code className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <span>
              Design and Developed by{" "}
              <a
                href="https://www.nexirasolution.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#217A3A] transition-colors hover:text-[#43AE55] hover:underline"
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
