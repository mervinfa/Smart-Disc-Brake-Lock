import { Text, View } from "react-native";
import { Clock } from "lucide-react-native";
import { colors, formatWib } from "@smart-disc-lock/shared";
import type { DeviceActivitySummary } from "../hooks";
import { formatDurationSeconds } from "../utils";

interface AlarmSummaryCardProps {
  summary: DeviceActivitySummary | undefined;
  isLoading: boolean;
}

export function AlarmSummaryCard({ summary, isLoading }: AlarmSummaryCardProps) {
  return (
    <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <View className="flex-row items-center">
        <Clock size={16} color={colors.zinc[400]} strokeWidth={2} />
        <Text className="ml-2 font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
          Ringkasan Alarm Terakhir
        </Text>
      </View>

      {isLoading ? (
        <Text className="mt-3 font-sans text-sm text-zinc-400">Memuat ringkasan...</Text>
      ) : (
        <View className="mt-3 gap-2.5">
          <View className="flex-row items-center justify-between">
            <Text className="font-sans text-sm text-zinc-400">Terakhir nyala</Text>
            <Text className="font-mono text-xs text-zinc-100">
              {summary?.lastAlarmOnAt ? formatWib(summary.lastAlarmOnAt) : "-"}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-sans text-sm text-zinc-400">Terakhir mati</Text>
            <Text className="font-mono text-xs text-zinc-100">
              {summary?.lastAlarmOffAt ? formatWib(summary.lastAlarmOffAt) : "-"}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-sans text-sm text-zinc-400">Durasi terakhir</Text>
            <Text className="font-mono text-xs text-zinc-100">
              {formatDurationSeconds(summary?.lastAlarmDurationSeconds ?? null)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
