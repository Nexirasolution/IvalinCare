"use client";

import { useEffect, useRef, useState } from "react";

const VARIANT_HIDDEN = {
  "fade-up": "opacity-0 translate-y-8",
  "zoom-soft": "opacity-0 scale-[0.97] translate-y-6",
  "slide-left": "opacity-0 -translate-x-7 translate-y-3",
  "slide-right": "opacity-0 translate-x-7 translate-y-3",
};

const VARIANT_VISIBLE = {
  "fade-up": "opacity-100 translate-y-0",
  "zoom-soft": "opacity-100 scale-100 translate-y-0",
  "slide-left": "opacity-100 translate-x-0 translate-y-0",
  "slide-right": "opacity-100 translate-x-0 translate-y-0",
};

export default function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  className = "",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass = VARIANT_HIDDEN[variant] || VARIANT_HIDDEN["fade-up"];
  const visibleClass = VARIANT_VISIBLE[variant] || VARIANT_VISIBLE["fade-up"];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: delay ? `${delay}ms` : undefined }}
      className={`overflow-x-clip transition-all duration-700 ease-out will-change-transform ${
        visible ? visibleClass : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
}
