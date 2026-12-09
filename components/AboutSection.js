import Image from "next/image";
import { Leaf, FlaskConical, ShieldCheck, Heart } from "lucide-react";

const ABOUT_PILLARS = [
  {
    title: "Nature-Inspired Care",
    icon: Leaf,
    accent: "green",
  },
  {
    title: "Thoughtful Formulations",
    icon: FlaskConical,
    accent: "pink",
  },
  {
    title: "Quality Focused",
    icon: ShieldCheck,
    accent: "green",
  },
  {
    title: "Everyday Glow",
    icon: Heart,
    accent: "pink",
  },
];

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-ivalincare-heading"
      className="w-full bg-white px-4 py-12 sm:px-6 lg:px-[4%] lg:py-16"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Soft Pink & Green Framed Botanical Skincare Image */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto aspect-[4/3.4] w-full max-w-[500px] overflow-hidden rounded-[12px] border border-[#F2E9EE] bg-gradient-to-br from-[#FCE7F1]/70 via-[#FFF5FA] to-[#EAF8DD]/65 p-3 shadow-[0_8px_25px_rgba(236,22,140,0.06)]">
            <div className="relative h-full w-full overflow-hidden rounded-[10px]">
              <Image
                src="/images/categories/skincare.png"
                alt="Ivalincare natural botanical skincare collection"
                fill
                sizes="(max-width: 1024px) 92vw, 480px"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Story & Trust Pillars */}
        <div className="text-left lg:col-span-7">
          <span className="inline-flex rounded-[8px] bg-[#FCE7F1] px-3 py-1 text-[11px] font-semibold uppercase tracking-[2px] text-[#EC168C]">
            About Us
          </span>

          <h1
            id="about-ivalincare-heading"
            className="mt-3 text-[30px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:text-[36px] lg:text-[42px]"
          >
            About Ivalincare
          </h1>

          <div className="mt-4 max-w-[580px] space-y-3.5 text-[15px] leading-[1.7] text-[#737373] sm:text-[17px]">
            <p>
              Ivalincare crafts gentle, botanical-inspired skincare designed to
              nourish your skin with timeless plant wisdom and clean, everyday care.
            </p>
            <p>
              Every formulation pairs trusted natural extracts with calm, mindful
              rituals so your daily routine feels restorative, balanced, and
              effortlessly radiant.
            </p>
          </div>

          {/* 4 Feature Icon Cards */}
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {ABOUT_PILLARS.map((item) => {
              const Icon = item.icon;
              const isPink = item.accent === "pink";
              return (
                <div
                  key={item.title}
                  className="flex flex-col items-start rounded-[12px] border border-[#F2E9EE] bg-white p-4 shadow-[0_6px_18px_rgba(236,22,140,0.05)]"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${
                      isPink
                        ? "bg-[#FCE7F1] text-[#EC168C]"
                        : "bg-[#EAF8DD] text-[#249E18]"
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="mt-3 text-[14px] font-semibold leading-snug text-[#171717]">
                    {item.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
