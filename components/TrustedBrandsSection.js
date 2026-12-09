"use client";

function BrandLogoCard({ storeName }) {
  return (
    <div className="flex h-[85px] w-full items-center justify-center rounded-[12px] border border-[#F2E9EE] bg-white p-4 shadow-[0_6px_18px_rgba(236,22,140,0.04)] transition-all duration-[250ms] ease-out hover:-translate-y-[3px] hover:border-[#EC168C]/45 min-[376px]:h-[95px] md:h-[105px] lg:h-[110px] lg:p-5 min-[1440px]:h-[117px]">
      <img
        src="/images/logo.png"
        alt={storeName}
        className="h-[48px] w-[85%] bg-transparent object-contain object-center min-[376px]:h-[55px] lg:h-[65px]"
      />
    </div>
  );
}

export default function TrustedBrandsSection({ storeName = "Ivalincare" }) {
  const brandSlots = Array.from({ length: 6 }, (_, index) => ({
    id: `brand-${index + 1}`,
    name: storeName,
  }));

  return (
    <section
      aria-labelledby="trusted-brands-heading"
      className="w-full bg-white px-[18px] pb-[46px] pt-[36px] md:px-[28px] lg:px-[46px] lg:pt-[56px]"
    >
      <div className="mx-auto w-full max-w-[1760px]">
        <h2
          id="trusted-brands-heading"
          className="mb-6 text-[24px] font-bold leading-[1.2] tracking-tight text-[#171717] sm:mb-8 sm:text-[28px] lg:mb-[40px] lg:text-[35px]"
        >
          Trusted By Leading Brands
        </h2>

        <div className="grid grid-cols-2 gap-[10px] min-[376px]:gap-[12px] md:grid-cols-3 md:gap-[16px] lg:grid-cols-4 lg:gap-[18px] min-[1440px]:grid-cols-6 min-[1440px]:gap-[24px]">
          {brandSlots.map((brand) => (
            <BrandLogoCard key={brand.id} storeName={brand.name} />
          ))}
        </div>
      </div>
    </section>
  );
}
