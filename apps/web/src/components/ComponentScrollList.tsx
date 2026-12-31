"use client";

import { Activity, BatteryCharging, BellOff, Cpu, Lock, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const COMPONENT_ITEMS = [
  { name: "ESP32", spec: "WiFi + FreeRTOS", iconKey: "cpu" },
  { name: "Limit Switch", spec: "GPIO 14 (INPUT_PULLUP)", iconKey: "lock" },
  { name: "Sensor Getar SW-420", spec: "GPIO 27 (Interrupt)", iconKey: "activity" },
  { name: "Sirine Lokal", spec: "GPIO 26 (Transistor)", iconKey: "volume" },
  { name: "Baterai Li-Ion", spec: "GPIO 34 (ADC 3.2 V - 4.2 V)", iconKey: "battery" },
  { name: "Kontrol Jarak Jauh", spec: "Supabase + RLS", iconKey: "bell" },
] as const;

type IconKey = (typeof COMPONENT_ITEMS)[number]["iconKey"];

function ComponentIcon({ iconKey }: { iconKey: IconKey }) {
  switch (iconKey) {
    case "cpu":
      return <Cpu className="h-5 w-5" strokeWidth={2} />;
    case "lock":
      return <Lock className="h-5 w-5" strokeWidth={2} />;
    case "activity":
      return <Activity className="h-5 w-5" strokeWidth={2} />;
    case "volume":
      return <Volume2 className="h-5 w-5" strokeWidth={2} />;
    case "battery":
      return <BatteryCharging className="h-5 w-5" strokeWidth={2} />;
    case "bell":
      return <BellOff className="h-5 w-5" strokeWidth={2} />;
  }
}

export function ComponentScrollList() {
  const containerRef = useRef<HTMLUListElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.14 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={containerRef} className="mt-8 divide-y divide-zinc-800/80 border-y border-zinc-800/80">
      {COMPONENT_ITEMS.map((item, idx) => {
        const enterDelay = idx * 90;
        const exitDelay = (COMPONENT_ITEMS.length - 1 - idx) * 60;
        return (
          <li
            key={item.name}
            style={{
              transitionDelay: `${visible ? enterDelay : exitDelay}ms`,
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`flex items-center justify-between gap-4 px-2 py-4 transition-all duration-700 will-change-transform hover:bg-zinc-900/45 sm:px-4 ${
              visible ? "translate-x-0 opacity-100" : "-translate-x-7 opacity-0"
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="font-mono text-xs text-zinc-500">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-emerald-400">
                <ComponentIcon iconKey={item.iconKey} />
              </span>
              <span className="text-sm font-semibold text-zinc-100 sm:text-base">
                {item.name}
              </span>
            </div>

            <span className="font-mono text-xs text-zinc-400 sm:text-sm">
              {item.spec}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
