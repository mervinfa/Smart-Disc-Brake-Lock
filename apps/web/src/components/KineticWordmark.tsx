"use client";

import { useEffect, useRef, useState } from "react";

const WORD = "SmartDiscLock";
const OFFSETS = [-1, 1.15, -0.6, 0.9, -1.25, 0.75, -0.85, 1.1, -0.5, 0.95, -1.1, 0.65, -0.95];

export function KineticWordmark() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const wave = (progress - 0.5) * 2;

  return (
    <div
      ref={sectionRef}
      aria-label="SmartDiscLock"
      className="flex w-full select-none items-center justify-center overflow-hidden px-4 py-20 sm:py-28"
    >
      <div className="flex items-baseline justify-center whitespace-nowrap font-sans font-extrabold tracking-tighter text-zinc-100">
        {WORD.split("").map((char, idx) => {
          const factor = OFFSETS[idx] ?? 0.8;
          const translateY = Math.round(wave * factor * 28);
          const rotate = Number((wave * factor * 4.5).toFixed(2));
          const opacity = Math.min(1, Math.max(0.2, 1 - Math.abs(wave) * 0.45 + 0.25));
          return (
            <span
              key={`${char}-${idx}`}
              style={{
                transform: `translate3d(0, ${translateY}px, 0) rotate(${rotate}deg)`,
                opacity,
                transition: "transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
              }}
              className="inline-block text-[10vw] leading-none will-change-transform sm:text-[9vw] lg:text-[8.5vw]"
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
