import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Shield, ShieldOff } from "lucide-react-native";
import { colors } from "@smart-disc-lock/shared";

interface ProtectionSwitchCardProps {
  isProtectionEnabled: boolean;
  isWaitingDevice: boolean;
  isSubmitting: boolean;
  onToggle: (nextEnabled: boolean) => void;
}

export function ProtectionSwitchCard({
  isProtectionEnabled,
  isWaitingDevice,
  isSubmitting,
  onToggle,
}: ProtectionSwitchCardProps) {
  const busy = isWaitingDevice || isSubmitting;

  return (
    <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
            Saklar Proteksi Sensor Getar
          </Text>
          <View className="mt-2 flex-row items-center">
            {isProtectionEnabled ? (
              <Shield size={18} color={colors.emerald[400]} strokeWidth={2} />
            ) : (
              <ShieldOff size={18} color={colors.zinc[400]} strokeWidth={2} />
            )}
            <Text
              className={`ml-2 font-sans-bold text-base ${
                isProtectionEnabled ? "text-emerald-400" : "text-zinc-400"
              }`}
            >
              {isProtectionEnabled ? "AKTIF (ON)" : "NONAKTIF (OFF)"}
            </Text>
          </View>
          <Text className="mt-1 font-sans text-xs text-zinc-400">
            {isWaitingDevice
              ? "Menunggu konfirmasi dari perangkat..."
              : "Posisi saklar mengikuti laporan terakhir perangkat."}
          </Text>
        </View>

        <Pressable
          onPress={() => onToggle(!isProtectionEnabled)}
          disabled={busy}
          accessibilityRole="switch"
          accessibilityState={{ checked: isProtectionEnabled, disabled: busy }}
          className={`min-h-[44px] min-w-[92px] flex-row items-center justify-center rounded-xl px-3.5 ${
            isProtectionEnabled
              ? "border border-emerald-500/40 bg-emerald-500/15"
              : "border border-zinc-700 bg-zinc-800"
          } disabled:opacity-60`}
        >
          {busy ? (
            <ActivityIndicator
              size="small"
              color={isProtectionEnabled ? colors.emerald[400] : colors.zinc[100]}
            />
          ) : (
            <Text
              className={`font-sans-bold text-sm ${
                isProtectionEnabled ? "text-emerald-400" : "text-zinc-100"
              }`}
            >
              {isProtectionEnabled ? "Matikan" : "Aktifkan"}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}
