export interface TriggerChartProps {
  deviceId: string;
}

export function TriggerChart({ deviceId }: TriggerChartProps) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-zinc-100">Grafik Aktivitas dan Trigger</h2>
        <span className="font-mono text-xs text-zinc-500">{deviceId}</span>
      </div>
      <p className="mt-3 text-sm text-zinc-400">
        Komponen grafik trigger akan diimplementasikan oleh Naufal.
      </p>
    </section>
  );
}
