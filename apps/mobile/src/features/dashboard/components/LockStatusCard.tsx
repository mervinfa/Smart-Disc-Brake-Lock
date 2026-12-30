import { Text, View } from "react-native";
import { Lock, Unlock } from "lucide-react-native";
import { colors, formatWib } from "@smart-disc-lock/shared";

interface LockStatusCardProps {
  isLocked: boolean;
  isOnline: boolean;
  lastChangedAt: string | null;
}

export function LockStatusCard({ isLocked, isOnline, lastChangedAt }: LockStatusCardProps) {
  return (
    <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
          Status Silinder Kunci (Pin 14)
        </Text>
        {!isOnline ? (
          <View className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5">
            <Text className="font-sans-medium text-xs text-amber-400">Data terakhir</Text>
          </View>
        ) : null}
      </View>

      <View className="mt-3 flex-row items-center">
        <View
          className={`h-11 w-11 items-center justify-center rounded-xl ${
            isLocked ? "bg-emerald-500/15" : "bg-amber-500/15"
          }`}
        >
          {isLocked ? (
            <Lock size={22} color={colors.emerald[400]} strokeWidth={2} />
          ) : (
            <Unlock size={22} color={colors.amber[400]} strokeWidth={2} />
          )}
        </View>
        <View className="ml-3 flex-1">
          <Text
            className={`font-sans-extrabold text-xl ${
              isLocked ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {isLocked ? "TERKUNCI" : "TERBUKA"}
          </Text>
          <Text className="mt-0.5 font-mono text-xs text-zinc-400">
            {lastChangedAt ? formatWib(lastChangedAt) : "Belum ada perubahan"}
          </Text>
        </View>
      </View>
    </View>
  );
}
