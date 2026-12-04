import Image from "next/image";
import { Leaf, FlaskConical, ShieldCheck, Heart } from "lucide-react";

const ABOUT_PILLARS = [
  {
    title: "Nature-Inspired Care",
    icon: Leaf,
  },
  {
    title: "Thoughtful Formulations",
    icon: FlaskConical,
  },
  {
    title: "Quality Focused",
    icon: ShieldCheck,
  },
  {
    title: "Everyday Glow",
    icon: Heart,
  },
];

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-ivalincare-heading"
      className="relative w-full overflow-hidden bg-[#FFF9FC] px-[5%] py-12 sm:py-[60px]"
    >
      {/* Animated Light Pink, Light Green & White Waves behind About Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#FCE8F1]/75 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-[#EAF8DD]/70 blur-3xl" />

        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute bottom-0 left-0 h-24 w-full sm:h-36"
        >
          <path
            d="M0,120 C310,45 640,170 980,105 C1200,64 1340,80 1440,115 L1440,200 L0,200 Z"
            fill="#EAF8DD"
            fillOpacity="0.65"
          />
          <path
            d="M0,155 C340,115 680,190 1040,145 C1220,122 1350,145 1440,162 L1440,200 L0,200 Z"
            fill="#FCE8F1"
            fillOpacity="0.65"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column (~45%): Botanical Skincare Composition */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto flex aspect-[4/3.6] w-full max-w-[490px] items-center justify-center overflow-hidden rounded-[28px] border border-[#F5A5CC]/35 bg-gradient-to-br from-[#FFF4F9] via-[#FCE8F1]/80 to-[#EAF8DD]/45 p-6 shadow-[0_14px_38px_rgba(236,22,140,0.08)] sm:p-8">
            {/* Soft inner halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full bg-white/75 blur-2xl"
            />

            {/* Subtle top-left & bottom-right swaying botanical leaf linework */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 100"
              fill="none"
              className="animate-leaf-sway pointer-events-none absolute left-3 top-3 h-20 w-24 opacity-80"
            >
              <path
                d="M12,72 C22,30 56,12 98,16 C80,50 48,68 12,72 Z"
                fill="#EAF8DD"
                stroke="#4CAF50"
                strokeOpacity="0.45"
                strokeWidth="1.4"
              />
              <path
                d="M16,69 C42,48 66,32 90,20"
                stroke="#168B20"
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>

            <svg
              aria-hidden="true"
              viewBox="0 0 120 100"
              fill="none"
              className="animate-leaf-float pointer-events-none absolute bottom-3 right-3 h-20 w-24 rotate-180 opacity-80"
            >
              <path
                d="M12,72 C22,30 56,12 98,16 C80,50 48,68 12,72 Z"
                fill="#FCE8F1"
                stroke="#EC168C"
                strokeOpacity="0.32"
                strokeWidth="1.4"
              />
              <path
                d="M16,69 C42,48 66,32 90,20"
                stroke="#EC168C"
                strokeOpacity="0.3"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>

            {/* Primary clean botanical product visual (object-contain) */}
            <div className="relative z-10 flex h-full w-full items-center justify-center">
              <div className="relative h-full w-full">
                <Image
                  src="/images/categories/skincare.png"
                  alt="Ivalincare natural botanical skincare collection"
                  fill
                  sizes="(max-width: 1024px) 90vw, 460px"
                  className="object-contain drop-shadow-[0_14px_24px_rgba(32,32,32,0.12)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (~55%): Editorial Story & 4 Trust Pillars */}
        <div className="text-center lg:col-span-7 lg:text-left">
          {/* Eyebrow */}
          <div className="inline-flex items-center justify-center gap-3 lg:justify-start">
            <span className="h-[1.5px] w-7 bg-[#EC168C]/55" />
            <span className="text-[12px] font-semibold uppercase tracking-[3px] text-[#EC168C]">
              ABOUT US
            </span>
            <span className="h-[1.5px] w-7 bg-[#EC168C]/55" />
          </div>

          {/* Serif Section Heading matching sitewide design */}
          <h2
            id="about-ivalincare-heading"
            className="mt-3 font-display text-3xl font-bold italic leading-[1.14] tracking-tight sm:text-4xl lg:text-[44px]"
          >
            <span className="text-[#168B20]">About</span>{" "}
            <span className="text-[#EC168C]">Ivalincare</span>
          </h2>

          {/* Clean Storytelling Copy */}
          <div className="mx-auto mt-4 max-w-[560px] space-y-3 text-[15px] leading-[1.65] text-[#666666] sm:text-[16px] lg:mx-0">
            <p>
              Ivalincare crafts gentle, botanical-inspired skincare designed to nourish your skin
              with timeless plant wisdom and clean, everyday care.
            </p>
            <p>
              Every formulation pairs trusted natural extracts with calm, mindful rituals so your
              daily routine feels restorative, balanced, and effortlessly radiant.
            </p>
          </div>

          {/* 4 Feature Icon Highlights */}
          <div className="mt-8 grid grid-cols-2 gap-y-6 rounded-2xl border border-[#E9E5DB] bg-white/85 px-3 py-5 shadow-[0_6px_22px_rgba(32,32,32,0.03)] sm:px-5 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-[#EC168C]/20">
            {ABOUT_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col items-center px-3 text-center"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FCE8F1] text-[#EC168C]">
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="mt-2.5 text-[14px] font-medium leading-snug text-[#202020]">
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
