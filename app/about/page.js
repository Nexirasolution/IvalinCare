import Navbar from "@/components/Navbar";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us | Ivalincare",
  description:
    "Discover Ivalincare — botanical-inspired skincare crafted with timeless plant wisdom and thoughtful everyday formulations.",
};

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB] text-[#171717]">
      <Navbar settings={settings} />

      <main className="flex-1 bg-[#F8F9FB]">
        <AboutSection />
      </main>

      <WhatsAppButton />
      <Footer settings={settings} />
    </div>
  );
}
