import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { ShieldAlert, ShieldCheck } from "lucide-react-native";
import { colors, formatWib } from "@smart-disc-lock/shared";
import { formatDurationSeconds } from "../utils";

interface AlarmStatusCardProps {
  isAlarmActive: boolean;
  lastAlarmOnAt: string | null;
}

export function AlarmStatusCard({ isAlarmActive, lastAlarmOnAt }: AlarmStatusCardProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    if (!isAlarmActive || !lastAlarmOnAt) {
      setElapsedSeconds(0);
      return;
    }

    const startMs = Date.parse(lastAlarmOnAt);
    if (Number.isNaN(startMs)) {
      setElapsedSeconds(0);
      return;
    }

    const update = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [isAlarmActive, lastAlarmOnAt]);

  return (
    <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <Text className="font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
        Status Alarm
      </Text>

      <View className="mt-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View
            className={`h-11 w-11 items-center justify-center rounded-xl ${
              isAlarmActive ? "bg-rose-500/15" : "bg-emerald-500/15"
            }`}
          >
            {isAlarmActive ? (
              <ShieldAlert size={22} color={colors.rose[400]} strokeWidth={2} />
            ) : (
              <ShieldCheck size={22} color={colors.emerald[400]} strokeWidth={2} />
            )}
          </View>
          <View className="ml-3">
            <Text
              className={`font-sans-extrabold text-xl ${
                isAlarmActive ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {isAlarmActive ? "BAHAYA" : "AMAN"}
            </Text>
            <Text className="mt-0.5 font-sans text-xs text-zinc-400">
              {isAlarmActive ? "Sirine perangkat berbunyi" : "Tidak ada gangguan getaran"}
            </Text>
          </View>
        </View>

        {isAlarmActive ? (
          <View className="items-end">
            <Text className="font-sans text-xs text-zinc-400">Durasi berjalan</Text>
            <Text className="font-mono-bold text-base text-rose-400">
              {formatDurationSeconds(elapsedSeconds)}
            </Text>
          </View>
        ) : null}
      </View>

      {isAlarmActive && lastAlarmOnAt ? (
        <Text className="mt-3 font-mono text-xs text-zinc-400">
          Mulai: {formatWib(lastAlarmOnAt)}
        </Text>
      ) : null}
    </View>
  );
}
