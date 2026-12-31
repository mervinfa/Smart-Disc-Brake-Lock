"use client";

export type ComponentModelKind =
  | "esp32"
  | "limit-switch"
  | "sw420"
  | "siren"
  | "battery"
  | "cloud";

export interface Component3DModelProps {
  kind: ComponentModelKind;
}

export function Component3DModel({ kind }: Component3DModelProps) {
  return (
    <div
      aria-hidden="true"
      className="flex h-[72px] w-[72px] shrink-0 items-center justify-center [perspective:420px]"
    >
      <div className="component-3d-spin relative h-12 w-12 [transform-style:preserve-3d] hover:[animation-play-state:paused]">
        {kind === "esp32" && (
          <>
            <div className="absolute inset-x-0.5 inset-y-2 rounded-md border border-zinc-700 bg-zinc-900 shadow-inner [transform:translateZ(6px)]">
              <div className="mx-auto mt-1.5 h-4 w-6 rounded-sm border border-zinc-500/70 bg-zinc-400/80" />
              <div className="mx-auto mt-1 flex w-8 justify-between">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="h-1.5 w-3 rounded-sm bg-zinc-500" />
              </div>
            </div>
            <div className="absolute inset-x-0.5 inset-y-2 rounded-md border border-zinc-800 bg-zinc-950 [transform:rotateY(180deg)_translateZ(6px)]" />
            <div className="absolute inset-y-2 left-0.5 w-3 bg-zinc-700 [transform:rotateY(-90deg)_translateZ(6px)]" />
            <div className="absolute inset-y-2 right-0.5 w-3 bg-zinc-700 [transform:rotateY(90deg)_translateZ(6px)]" />
          </>
        )}

        {kind === "limit-switch" && (
          <>
            <div className="absolute inset-x-1 bottom-2 top-4 rounded-sm border border-zinc-700 bg-zinc-900 [transform:translateZ(7px)]">
              <div className="mx-auto mt-2 flex w-6 justify-between">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
              </div>
            </div>
            <div className="absolute inset-x-1 bottom-2 top-4 rounded-sm border border-zinc-800 bg-zinc-950 [transform:rotateY(180deg)_translateZ(7px)]" />
            <div className="absolute left-1.5 right-1 top-2 h-1.5 origin-left -rotate-12 rounded-sm bg-zinc-400 [transform:translateZ(7px)]" />
            <div className="absolute right-2.5 top-2.5 h-2 w-2 rounded-sm bg-rose-500 [transform:translateZ(7px)]" />
          </>
        )}

        {kind === "sw420" && (
          <>
            <div className="absolute inset-x-0.5 inset-y-2.5 rounded-md border border-sky-500/60 bg-sky-500/25 [transform:translateZ(6px)]">
              <div className="flex h-full items-center justify-around px-1">
                <span className="h-3.5 w-3.5 rounded-sm border border-zinc-700 bg-zinc-900" />
                <span className="h-3 w-4 rounded-full bg-amber-400" />
              </div>
            </div>
            <div className="absolute inset-x-0.5 inset-y-2.5 rounded-md border border-sky-500/40 bg-zinc-950 [transform:rotateY(180deg)_translateZ(6px)]" />
          </>
        )}

        {kind === "siren" && (
          <>
            <div className="absolute inset-1.5 flex items-center justify-center rounded-full border-2 border-zinc-500 bg-zinc-900 [transform:translateZ(7px)]">
              <span className="h-4 w-4 rounded-full border border-emerald-400 bg-emerald-500/30" />
            </div>
            <div className="absolute inset-2.5 rounded-full border border-zinc-700 bg-zinc-950 [transform:rotateY(180deg)_translateZ(7px)]" />
          </>
        )}

        {kind === "battery" && (
          <>
            <div className="absolute inset-x-1 inset-y-3 rounded-md border border-emerald-400/70 bg-emerald-500/30 [transform:translateZ(7px)]">
              <div className="h-full w-2 rounded-l bg-zinc-900/90" />
            </div>
            <div className="absolute right-0 top-4 h-4 w-1.5 rounded-r-sm bg-zinc-100 [transform:translateZ(7px)]" />
            <div className="absolute inset-x-1 inset-y-3 rounded-md border border-emerald-500/40 bg-zinc-950 [transform:rotateY(180deg)_translateZ(7px)]" />
          </>
        )}

        {kind === "cloud" && (
          <>
            <div className="absolute inset-x-1 top-1.5 h-2.5 rounded-md border border-zinc-500 bg-zinc-800 [transform:translateZ(6px)]" />
            <div className="absolute inset-x-1 top-5 h-2.5 rounded-md border border-emerald-400/80 bg-emerald-500/25 [transform:translateZ(8px)]" />
            <div className="absolute inset-x-1 top-8.5 h-2.5 rounded-md border border-zinc-500 bg-zinc-800 [transform:translateZ(6px)]" />
          </>
        )}
      </div>
    </div>
  );
}
