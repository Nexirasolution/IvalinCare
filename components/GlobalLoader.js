import Image from "next/image";

export default function GlobalLoader({ label = "Loading..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#FFFFFF] px-6"
    >
      {/* Corner Soft Botanical Radial Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#FCE7F3]/85 blur-3xl sm:h-[420px] sm:w-[420px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-[#DCFCE7]/80 blur-3xl sm:h-[420px] sm:w-[420px]"
      />

      {/* Top-Left Subtle Wave Accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 720 220"
        preserveAspectRatio="none"
        className="animate-wave-slow pointer-events-none absolute left-0 top-0 h-28 w-[72%] max-w-[680px] sm:h-40"
      >
        <defs>
          <linearGradient id="loaderTopWave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#DCFCE7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L560,0 C445,75 305,45 205,118 C115,184 52,175 0,210 Z"
          fill="url(#loaderTopWave)"
        />
      </svg>

      {/* Bottom Flowing Pastel Pink & Light Green Layered Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="animate-wave-reverse pointer-events-none absolute bottom-0 left-0 h-28 w-full sm:h-44"
      >
        <defs>
          <linearGradient id="loaderBotGreen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DCFCE7" stopOpacity="0.3" />
            <stop offset="55%" stopColor="#DCFCE7" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#BBF7D0" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="loaderBotPink" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FBCFE8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path
          d="M0,150 C290,95 620,210 960,120 C1180,62 1325,35 1440,78 L1440,240 L0,240 Z"
          fill="url(#loaderBotGreen)"
        />
        <path
          d="M0,175 C240,120 460,215 780,195 C1060,175 1245,95 1440,135 L1440,240 L0,240 Z"
          fill="url(#loaderBotPink)"
        />
        <path
          d="M0,212 C380,178 720,235 1120,192 C1275,175 1375,188 1440,202 L1440,240 L0,240 Z"
          fill="#FFFFFF"
          fillOpacity="0.65"
        />
      </svg>

      {/* Center Stack: Breathing Original Logo -> Pink Halo -> Progress Bar -> Loading... */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        {/* Subtle Swaying Botanical Leaf Accent Behind Logo (non-distorting companion) */}
        <div className="relative flex flex-col items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 120 100"
            fill="none"
            className="animate-leaf-sway pointer-events-none absolute -left-8 top-2 h-16 w-20 opacity-45 sm:-left-10 sm:h-20 sm:w-24"
          >
            <path
              d="M16,86 C26,38 62,16 106,18 C92,62 56,84 16,86 Z"
              fill="#DCFCE7"
              stroke="#4CAF50"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          </svg>

          {/* Original Ivalincare Logo with Smooth 3s Breathing Pulse */}
          <div className="animate-logo-breathe relative z-10 flex items-center justify-center">
            <Image
              src="/images/logo.png"
              alt="Ivalincare"
              width={260}
              height={260}
              priority
              style={{ objectFit: "contain" }}
              className="-my-8 h-[195px] w-[195px] object-contain sm:-my-10 sm:h-[245px] sm:w-[245px]"
            />
          </div>

          {/* Soft Light Pink Radial Glow Underneath Logo Expanding With Each Breath */}
          <div
            aria-hidden="true"
            className="animate-glow-breathe pointer-events-none mt-1 h-4 w-36 rounded-full bg-[#EC4899]/35 blur-md sm:w-48"
          />
        </div>

        {/* Slim Horizontal Rounded Progress Bar */}
        <div className="relative mt-6 h-[6px] w-[220px] overflow-hidden rounded-full bg-[#FCE7F3] shadow-inner sm:w-[270px]">
          <div className="animate-progress-sweep relative h-full w-3/4 rounded-full bg-gradient-to-r from-[#EC4899]/75 via-[#EC4899] to-[#F9A8D4]">
            <span
              aria-hidden="true"
              className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_3px_rgba(236,72,153,0.75)]"
            />
          </div>
        </div>

        {/* Loading Text with Subtle Opacity Pulse & Flanking Pink Hairlines */}
        <div className="animate-loading-text mt-4 flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1px] w-7 bg-[#EC4899]/55 sm:w-10" />
          <p className="font-body text-[14px] font-medium tracking-[6px] text-[#222222] sm:text-[15px]">
            {label}
          </p>
          <span className="h-[1px] w-7 bg-[#EC4899]/55 sm:w-10" />
        </div>
      </div>
    </div>
  );
}
