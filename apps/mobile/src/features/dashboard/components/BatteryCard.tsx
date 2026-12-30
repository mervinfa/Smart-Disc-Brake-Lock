import { Text, View } from "react-native";
import { Battery, BatteryLow, BatteryMedium, BatteryFull } from "lucide-react-native";
import { batteryLevel, colors, estimateDays } from "@smart-disc-lock/shared";

interface BatteryCardProps {
  percent: number | null;
  voltage: number | null;
}

export function BatteryCard({ percent, voltage }: BatteryCardProps) {
  const safePercent = percent ?? 0;
  const level = percent !== null ? batteryLevel(safePercent) : null;
  const days = percent !== null ? estimateDays(safePercent) : null;

  const tone =
    level === "OPTIMAL"
      ? { text: "text-emerald-400", bg: "bg-emerald-500", badge: "bg-emerald-500/15 border-emerald-500/40", icon: colors.emerald[400] }
      : level === "CUKUP"
        ? { text: "text-amber-400", bg: "bg-amber-500", badge: "bg-amber-500/15 border-amber-500/40", icon: colors.amber[400] }
        : level === "BATERAI LEMAH"
          ? { text: "text-rose-400", bg: "bg-rose-500", badge: "bg-rose-500/15 border-rose-500/40", icon: colors.rose[400] }
          : { text: "text-zinc-400", bg: "bg-zinc-700", badge: "bg-zinc-800 border-zinc-700", icon: colors.zinc[400] };

  const IconComponent =
    level === "OPTIMAL"
      ? BatteryFull
      : level === "CUKUP"
        ? BatteryMedium
        : level === "BATERAI LEMAH"
          ? BatteryLow
          : Battery;

  return (
    <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
          Daya Baterai Li-Ion
        </Text>
        <View className={`rounded-full border px-2.5 py-0.5 ${tone.badge}`}>
          <Text className={`font-sans-semibold text-xs ${tone.text}`}>
            {level ?? "BELUM ADA DATA"}
          </Text>
        </View>
      </View>

      <View className="mt-3 flex-row items-end justify-between">
        <View className="flex-row items-center">
          <IconComponent size={24} color={tone.icon} strokeWidth={2} />
          <Text className="ml-2 font-mono-bold text-3xl text-zinc-100">
            {percent !== null ? `${percent}%` : "-"}
          </Text>
        </View>
        <View className="items-end">
          <Text className="font-mono text-sm text-zinc-100">
            {voltage !== null ? `${Number(voltage).toFixed(2)} V` : "- V"}
          </Text>
          <Text className="mt-0.5 font-sans text-xs text-zinc-400">
            {days !== null ? `Estimasi ${days} hari` : "Estimasi belum tersedia"}
          </Text>
        </View>
      </View>

      <View className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
        <View
          className={`h-full rounded-full ${tone.bg}`}
          style={{ width: `${Math.min(100, Math.max(0, safePercent))}%` }}
        />
      </View>
      <Text className="mt-1.5 font-sans text-xs text-zinc-500">
        Rentang sel 3.20 V sampai 4.20 V (angka sisa hari bersifat estimasi).
      </Text>
    </View>
  );
}
