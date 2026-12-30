import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { LogOut, Plus, Radio, Wifi, WifiOff } from "lucide-react-native";
import { colors, formatWib } from "@smart-disc-lock/shared";
import { useAuth } from "@/features/auth";
import { useSelectedDevice } from "@/lib/selected-device";
import {
  useDeviceRealtime,
  useDevices,
  useDeviceSummary,
  useOnlineStatus,
  useSendDeviceCommand,
} from "../hooks";
import { isPendingCommandFresh } from "../utils";
import { AlarmStatusCard } from "./AlarmStatusCard";
import { AlarmSummaryCard } from "./AlarmSummaryCard";
import { BatteryCard } from "./BatteryCard";
import { EmergencyBanner } from "./EmergencyBanner";
import { LockStatusCard } from "./LockStatusCard";
import { ProtectionSwitchCard } from "./ProtectionSwitchCard";
import { RegisterDeviceModal } from "./RegisterDeviceModal";

export function DashboardScreen() {
  const { signOut } = useAuth();
  const { selectedDeviceId, setSelectedDeviceId } = useSelectedDevice();
  const [modalVisible, setModalVisible] = useState(false);

  const devicesQuery = useDevices();
  const devices = devicesQuery.data ?? [];
  const activeDevice =
    devices.find((d) => d.id === selectedDeviceId) ?? devices[0] ?? null;

  useEffect(() => {
    if (activeDevice && activeDevice.id !== selectedDeviceId) {
      setSelectedDeviceId(activeDevice.id);
    }
  }, [activeDevice, selectedDeviceId, setSelectedDeviceId]);

  const realtimeStatus = useDeviceRealtime(activeDevice?.id ?? null);
  const summaryQuery = useDeviceSummary(activeDevice?.id ?? null);
  const commandMutation = useSendDeviceCommand();
  const isOnline = useOnlineStatus(activeDevice?.last_seen_at ?? null);

  const realtimeBadge =
    realtimeStatus === "connected"
      ? { label: "Realtime Terhubung", color: "text-sky-400", box: "border-sky-500/40 bg-sky-500/15", icon: colors.sky[400] }
      : realtimeStatus === "connecting"
        ? { label: "Menghubungkan", color: "text-amber-400", box: "border-amber-500/40 bg-amber-500/15", icon: colors.amber[400] }
        : { label: "Terputus", color: "text-rose-400", box: "border-rose-500/40 bg-rose-500/15", icon: colors.rose[400] };

  function handleStopAlarm() {
    if (!activeDevice) return;
    commandMutation.mutate({ deviceId: activeDevice.id, command: "MATIKAN_ALARM" });
  }

  function handleToggleProtection(nextEnabled: boolean) {
    if (!activeDevice) return;
    commandMutation.mutate({
      deviceId: activeDevice.id,
      command: nextEnabled ? "SET_PROTECTION_ON" : "SET_PROTECTION_OFF",
    });
  }

  return (
    <ScrollView
      className="flex-1 bg-zinc-950"
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={devicesQuery.isRefetching}
          onRefresh={() => {
            void devicesQuery.refetch();
            void summaryQuery.refetch();
          }}
          tintColor={colors.emerald[400]}
        />
      }
    >
      <View className="mb-4 flex-row items-center justify-between">
        <View>
          <Text className="font-sans-bold text-xl text-zinc-100">Smart Disc Lock</Text>
          <Text className="font-sans text-xs text-zinc-400">Dekkson IoT Monitor</Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setModalVisible(true)}
            className="h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900"
            accessibilityLabel="Tambah perangkat"
          >
            <Plus size={18} color={colors.emerald[400]} strokeWidth={2} />
          </Pressable>
          <Pressable
            onPress={() => {
              void signOut();
            }}
            className="h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900"
            accessibilityLabel="Keluar"
          >
            <LogOut size={18} color={colors.zinc[400]} strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      {devicesQuery.isLoading ? (
        <View className="items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
          <ActivityIndicator color={colors.emerald[400]} />
          <Text className="mt-3 font-sans text-sm text-zinc-400">Memuat perangkat...</Text>
        </View>
      ) : devicesQuery.isError ? (
        <View className="rounded-2xl border border-rose-500/40 bg-zinc-900 p-5">
          <Text className="font-sans-semibold text-base text-rose-400">
            Gagal memuat data perangkat
          </Text>
          <Text className="mt-1 font-sans text-sm text-zinc-400">
            Periksa koneksi internet Anda lalu coba muat ulang.
          </Text>
          <Pressable
            onPress={() => {
              void devicesQuery.refetch();
            }}
            className="mt-4 min-h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4"
          >
            <Text className="font-sans-bold text-sm text-zinc-950">Coba Lagi</Text>
          </Pressable>
        </View>
      ) : !activeDevice ? (
        <View className="items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <Text className="font-sans-bold text-base text-zinc-100">
            Belum ada perangkat terdaftar
          </Text>
          <Text className="mt-1 text-center font-sans text-sm text-zinc-400">
            Daftarkan Smart Disc Lock ESP32 untuk mulai memantau status kunci, alarm, dan baterai.
          </Text>
          <Pressable
            onPress={() => setModalVisible(true)}
            className="mt-4 min-h-[44px] flex-row items-center justify-center rounded-xl bg-emerald-500 px-5"
          >
            <Plus size={18} color={colors.zinc[950]} strokeWidth={2} />
            <Text className="ml-2 font-sans-bold text-sm text-zinc-950">
              Daftarkan Perangkat
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {devices.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-3"
              contentContainerStyle={{ gap: 8 }}
            >
              {devices.map((item) => {
                const selected = item.id === activeDevice.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedDeviceId(item.id)}
                    className={`min-h-[44px] justify-center rounded-xl border px-3.5 ${
                      selected
                        ? "border-emerald-500 bg-emerald-500/15"
                        : "border-zinc-800 bg-zinc-900"
                    }`}
                  >
                    <Text
                      className={`font-sans-semibold text-sm ${
                        selected ? "text-emerald-400" : "text-zinc-400"
                      }`}
                    >
                      {item.device_name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="font-sans-bold text-base text-zinc-100">
                  {activeDevice.device_name}
                </Text>
                <Text className="mt-0.5 font-mono text-xs text-zinc-500">
                  ID: {activeDevice.id}
                </Text>
              </View>
              <View
                className={`flex-row items-center rounded-full border px-2.5 py-1 ${
                  isOnline
                    ? "border-emerald-500/40 bg-emerald-500/15"
                    : "border-rose-500/40 bg-rose-500/15"
                }`}
              >
                {isOnline ? (
                  <Wifi size={14} color={colors.emerald[400]} strokeWidth={2} />
                ) : (
                  <WifiOff size={14} color={colors.rose[400]} strokeWidth={2} />
                )}
                <Text
                  className={`ml-1.5 font-sans-semibold text-xs ${
                    isOnline ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isOnline ? "Online" : "Offline"}
                </Text>
              </View>
            </View>

            <View className="mt-3 flex-row flex-wrap items-center justify-between gap-2">
              <View className={`flex-row items-center rounded-full border px-2.5 py-1 ${realtimeBadge.box}`}>
                <Radio size={13} color={realtimeBadge.icon} strokeWidth={2} />
                <Text className={`ml-1.5 font-sans-medium text-xs ${realtimeBadge.color}`}>
                  {realtimeBadge.label}
                </Text>
              </View>
              <Text className="font-mono text-xs text-zinc-400">
                Terakhir aktif:{" "}
                {activeDevice.last_seen_at ? formatWib(activeDevice.last_seen_at) : "Belum pernah"}
              </Text>
            </View>
          </View>

          {commandMutation.error ? (
            <View className="mb-3 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3">
              <Text className="font-sans text-sm text-rose-400">
                {commandMutation.error instanceof Error
                  ? commandMutation.error.message
                  : "Gagal mengirim perintah."}
              </Text>
            </View>
          ) : null}

          {activeDevice.is_alarm_active ? (
            <EmergencyBanner
              isWaitingDevice={isPendingCommandFresh(activeDevice, "MATIKAN_ALARM")}
              isSubmitting={commandMutation.isPending}
              onStopAlarm={handleStopAlarm}
            />
          ) : null}

          <LockStatusCard
            isLocked={activeDevice.is_locked}
            isOnline={isOnline}
            lastChangedAt={summaryQuery.data?.lastLockChangedAt ?? null}
          />

          <AlarmStatusCard
            isAlarmActive={activeDevice.is_alarm_active}
            lastAlarmOnAt={summaryQuery.data?.lastAlarmOnAt ?? null}
          />

          <ProtectionSwitchCard
            isProtectionEnabled={activeDevice.is_protection_enabled}
            isWaitingDevice={isPendingCommandFresh(activeDevice, [
              "SET_PROTECTION_ON",
              "SET_PROTECTION_OFF",
            ])}
            isSubmitting={commandMutation.isPending}
            onToggle={handleToggleProtection}
          />

          <BatteryCard
            percent={activeDevice.battery_percent}
            voltage={activeDevice.battery_voltage}
          />

          <AlarmSummaryCard
            summary={summaryQuery.data}
            isLoading={summaryQuery.isLoading}
          />
        </>
      )}

      <RegisterDeviceModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onRegistered={(newId) => setSelectedDeviceId(newId)}
      />
    </ScrollView>
  );
}
