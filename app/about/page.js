import Link from "next/link";
import Navbar from "@/components/Navbar";
import AboutSection from "@/components/AboutSection";
import ScrollReveal from "@/components/ScrollReveal";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";
import { ArrowRight, Leaf } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us | Ivalincare",
  description:
    "Discover Ivalincare — botanical-inspired skincare crafted with timeless plant wisdom and thoughtful everyday formulations.",
};

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#202020]">
      <Navbar settings={settings} />

      <main className="flex-1">
        <ScrollReveal variant="fade-up">
          <AboutSection />
        </ScrollReveal>

        {/* Simple CTA bridge to product catalog */}
        <ScrollReveal variant="zoom-soft">
          <section className="relative w-full overflow-hidden bg-gradient-to-b from-white via-[#F6FBF4] to-[#EAF8DD]/55 px-[5%] py-12 text-center sm:py-14">
            <div className="mx-auto max-w-2xl">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF8DD] text-[#168B20]">
                <Leaf className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold italic text-[#168B20] sm:text-3xl">
                Explore Our Botanical Rituals
              </h2>
              <p className="mt-2.5 text-[15px] text-[#666666] sm:text-[16px]">
                Browse our curated skincare essentials made for gentle, daily nourishment.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4CAF50] px-7 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#168B20]"
              >
                <span>Shop All Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </ScrollReveal>
      </main>

      <WhatsAppButton />
      <Footer settings={settings} />
    </div>
  );
}
