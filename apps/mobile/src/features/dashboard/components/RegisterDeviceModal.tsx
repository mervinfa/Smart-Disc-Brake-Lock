import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, Text, TextInput, View } from "react-native";
import { KeyRound, Plus, X } from "lucide-react-native";
import { colors, registerDeviceSchema } from "@smart-disc-lock/shared";
import type { RegisterDeviceResult } from "@/lib/supabase";
import { useRegisterDevice } from "../hooks";

interface RegisterDeviceModalProps {
  visible: boolean;
  onClose: () => void;
  onRegistered: (deviceId: string) => void;
}

export function RegisterDeviceModal({
  visible,
  onClose,
  onRegistered,
}: RegisterDeviceModalProps) {
  const [deviceName, setDeviceName] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [created, setCreated] = useState<RegisterDeviceResult | null>(null);
  const registerMutation = useRegisterDevice();

  function handleClose() {
    setDeviceName("");
    setValidationError(null);
    setCreated(null);
    registerMutation.reset();
    onClose();
  }

  async function handleSubmit() {
    setValidationError(null);
    const parsed = registerDeviceSchema.safeParse({ deviceName });
    if (!parsed.success) {
      setValidationError("Nama perangkat wajib diisi (1 sampai 50 karakter).");
      return;
    }

    try {
      const result = await registerMutation.mutateAsync({
        deviceName: parsed.data.deviceName,
      });
      setCreated(result);
      onRegistered(result.new_device_id);
    } catch {
      // Error state ditangani oleh registerMutation.error.
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View className="flex-1 items-center justify-center bg-zinc-950/85 px-5">
        <View className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-sans-bold text-lg text-zinc-100">
              {created ? "Perangkat Terdaftar" : "Daftarkan Perangkat"}
            </Text>
            <Pressable
              onPress={handleClose}
              className="h-11 w-11 items-center justify-center rounded-xl bg-zinc-800"
              accessibilityLabel="Tutup"
            >
              <X size={18} color={colors.zinc[100]} strokeWidth={2} />
            </Pressable>
          </View>

          {created ? (
            <View className="mt-4">
              <View className="rounded-xl border border-amber-500/40 bg-amber-500/15 p-3">
                <Text className="font-sans-semibold text-xs text-amber-400">
                  Simpan Device API Key ini sekarang. Kunci hanya ditampilkan satu kali dan tidak
                  bisa dilihat kembali.
                </Text>
              </View>

              <View className="mt-4">
                <Text className="font-sans text-xs text-zinc-400">DEVICE_ID</Text>
                <Text selectable className="mt-1 rounded-xl bg-zinc-950 p-3 font-mono text-xs text-zinc-100">
                  {created.new_device_id}
                </Text>
              </View>

              <View className="mt-3">
                <View className="flex-row items-center">
                  <KeyRound size={14} color={colors.emerald[400]} strokeWidth={2} />
                  <Text className="ml-1.5 font-sans text-xs text-zinc-400">DEVICE_API_KEY</Text>
                </View>
                <Text selectable className="mt-1 rounded-xl bg-zinc-950 p-3 font-mono text-xs text-emerald-400">
                  {created.device_key}
                </Text>
              </View>

              <Pressable
                onPress={handleClose}
                className="mt-5 min-h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4"
              >
                <Text className="font-sans-bold text-sm text-zinc-950">Selesai</Text>
              </Pressable>
            </View>
          ) : (
            <View className="mt-4">
              <Text className="mb-1.5 font-sans-medium text-sm text-zinc-400">
                Nama Perangkat
              </Text>
              <TextInput
                className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 font-sans text-base text-zinc-100"
                placeholder="Contoh: Motor Vario Kampus"
                placeholderTextColor={colors.zinc[500]}
                maxLength={50}
                value={deviceName}
                onChangeText={setDeviceName}
              />

              {validationError ? (
                <Text className="mt-2 font-sans text-xs text-rose-400">{validationError}</Text>
              ) : null}

              {registerMutation.error ? (
                <Text className="mt-2 font-sans text-xs text-rose-400">
                  {registerMutation.error instanceof Error
                    ? registerMutation.error.message
                    : "Gagal mendaftarkan perangkat."}
                </Text>
              ) : null}

              <Pressable
                onPress={handleSubmit}
                disabled={registerMutation.isPending}
                className="mt-5 min-h-[48px] flex-row items-center justify-center rounded-xl bg-emerald-500 px-4 disabled:opacity-60"
              >
                {registerMutation.isPending ? (
                  <ActivityIndicator color={colors.zinc[950]} />
                ) : (
                  <>
                    <Plus size={18} color={colors.zinc[950]} strokeWidth={2} />
                    <Text className="ml-2 font-sans-bold text-sm text-zinc-950">
                      Daftarkan Perangkat
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
