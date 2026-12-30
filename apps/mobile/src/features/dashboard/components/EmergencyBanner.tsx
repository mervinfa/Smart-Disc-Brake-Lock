import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { AlertTriangle, BellOff } from "lucide-react-native";
import { colors } from "@smart-disc-lock/shared";

interface EmergencyBannerProps {
  isWaitingDevice: boolean;
  isSubmitting: boolean;
  onStopAlarm: () => void;
}

export function EmergencyBanner({
  isWaitingDevice,
  isSubmitting,
  onStopAlarm,
}: EmergencyBannerProps) {
  const disabled = isWaitingDevice || isSubmitting;

  return (
    <View className="mb-4 rounded-2xl border border-rose-400/50 bg-rose-600 p-4">
      <View className="flex-row items-center">
        <AlertTriangle size={22} color={colors.zinc[100]} strokeWidth={2} />
        <View className="ml-3 flex-1">
          <Text className="font-sans-extrabold text-base text-zinc-100">
            BAHAYA: ALARM AKTIF
          </Text>
          <Text className="mt-0.5 font-sans text-xs text-zinc-100/90">
            Sensor getar mendeteksi gangguan pada gembok cakram.
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onStopAlarm}
        disabled={disabled}
        className="mt-3 min-h-[48px] flex-row items-center justify-center rounded-xl bg-zinc-950 px-4 active:opacity-90 disabled:opacity-75"
      >
        {disabled ? (
          <>
            <ActivityIndicator size="small" color={colors.zinc[100]} />
            <Text className="ml-2 font-sans-bold text-sm text-zinc-100">
              Menunggu perangkat
            </Text>
          </>
        ) : (
          <>
            <BellOff size={18} color={colors.zinc[100]} strokeWidth={2} />
            <Text className="ml-2 font-sans-bold text-sm text-zinc-100">
              MATIKAN ALARM
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}
