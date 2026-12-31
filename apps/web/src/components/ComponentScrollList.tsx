"use client";

import { useEffect, useRef, useState } from "react";
import { Component3DModel, type ComponentModelKind } from "./Component3DModel";

const COMPONENT_ITEMS: readonly {
  name: string;
  spec: string;
  kind: ComponentModelKind;
}[] = [
  { name: "ESP32", spec: "WiFi + FreeRTOS", kind: "esp32" },
  { name: "Limit Switch", spec: "GPIO 14 (INPUT_PULLUP)", kind: "limit-switch" },
  { name: "Sensor Getar SW-420", spec: "GPIO 27 (Interrupt)", kind: "sw420" },
  { name: "Sirine Lokal", spec: "GPIO 26 (Transistor)", kind: "siren" },
  { name: "Baterai Li-Ion", spec: "GPIO 34 (ADC 3.2 V - 4.2 V)", kind: "battery" },
  { name: "Database & Akses", spec: "Supabase + RLS", kind: "cloud" },
];

export function ComponentScrollList() {
  const containerRef = useRef<HTMLUListElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const rect = el.getBoundingClientRect();
    const inViewNow = rect.top < window.innerHeight && rect.bottom > 0;
    setVisible(inViewNow);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.01, rootMargin: "0px 0px -10px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={containerRef} className="mt-8 divide-y divide-zinc-800/80 border-y border-zinc-800/80">
      {COMPONENT_ITEMS.map((item, idx) => {
        const enterDelay = idx * 80;
        const exitDelay = (COMPONENT_ITEMS.length - 1 - idx) * 45;
        return (
          <li
            key={item.name}
            style={{
              transitionDelay: `${visible ? enterDelay : exitDelay}ms`,
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`flex flex-col gap-2 px-2 py-3 transition-all duration-700 will-change-transform hover:bg-zinc-900/40 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4 ${
              visible ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0"
            }`}
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="font-mono text-xs text-zinc-500">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <Component3DModel kind={item.kind} />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-zinc-100 sm:text-base">
                  {item.name}
                </span>
                <span className="font-mono text-[11px] text-zinc-400 sm:hidden">
                  {item.spec}
                </span>
              </div>
            </div>

            <span className="hidden font-mono text-sm text-zinc-400 sm:inline">
              {item.spec}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
