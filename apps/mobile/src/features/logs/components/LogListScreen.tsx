import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Calendar, Filter, RefreshCw, Search } from "lucide-react-native";
import { colors, eventTypes, formatWib, type EventType } from "@smart-disc-lock/shared";
import { useDevices } from "@/features/dashboard";
import { useSelectedDevice } from "@/lib/selected-device";
import { shiftWibDate, toWibDateString } from "@/lib/wib-date";
import type { ActivityLogRow } from "@/lib/supabase";
import { useDeviceLogs } from "../hooks";
import { EVENT_META } from "../utils";

export function LogListScreen() {
  const { selectedDeviceId } = useSelectedDevice();
  const devicesQuery = useDevices();
  const devices = devicesQuery.data ?? [];
  const activeDevice =
    devices.find((d) => d.id === selectedDeviceId) ?? devices[0] ?? null;

  const today = useMemo(() => toWibDateString(), []);
  const [startDate, setStartDate] = useState(() => shiftWibDate(today, -6));
  const [endDate, setEndDate] = useState(() => today);
  const [selectedTypes, setSelectedTypes] = useState<EventType[]>([]);
  const [searchText, setSearchText] = useState("");

  const logsQuery = useDeviceLogs({
    deviceId: activeDevice?.id ?? null,
    startDate,
    endDate,
    types: selectedTypes,
    q: searchText,
  });

  const rows: ActivityLogRow[] = useMemo(
    () => logsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [logsQuery.data]
  );

  function toggleType(type: EventType) {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  }

  function applyPreset(daysBack: number) {
    const nowWib = toWibDateString();
    setEndDate(nowWib);
    setStartDate(shiftWibDate(nowWib, -daysBack));
  }

  function renderItem({ item }: { item: ActivityLogRow }) {
    const meta = EVENT_META[item.event_type];
    return (
      <View className="mb-2.5 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <View className="flex-row items-center justify-between gap-2">
          <View className={`rounded-full border px-2.5 py-0.5 ${meta.boxClass}`}>
            <Text className={`font-sans-semibold text-xs ${meta.textClass}`}>
              {meta.label}
            </Text>
          </View>
          <Text className="font-mono text-xs text-zinc-400">{formatWib(item.occurred_at)}</Text>
        </View>
        <Text className="mt-2 font-sans-semibold text-sm text-zinc-100">{item.title}</Text>
        {item.description ? (
          <Text className="mt-1 font-sans text-xs text-zinc-400">{item.description}</Text>
        ) : null}
        {item.duration_seconds !== null ? (
          <Text className="mt-1.5 font-mono text-xs text-zinc-500">
            Durasi: {item.duration_seconds} detik
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-zinc-950">
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View className="mb-4">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="font-sans-bold text-xl text-zinc-100">Riwayat Aktivitas</Text>
                <Text className="font-sans text-xs text-zinc-400">
                  {activeDevice ? activeDevice.device_name : "Belum ada perangkat"} (WIB)
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  void logsQuery.refetch();
                }}
                className="h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900"
                accessibilityLabel="Muat ulang log"
              >
                <RefreshCw size={18} color={colors.zinc[400]} strokeWidth={2} />
              </Pressable>
            </View>

            <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
              <View className="mb-3 flex-row items-center gap-2">
                <Calendar size={15} color={colors.zinc[400]} strokeWidth={2} />
                <Text className="font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
                  Rentang Tanggal (WIB, maks 92 hari)
                </Text>
              </View>

              <View className="mb-3 flex-row gap-2">
                {[
                  { label: "Hari Ini", days: 0 },
                  { label: "7 Hari", days: 6 },
                  { label: "30 Hari", days: 29 },
                ].map((preset) => (
                  <Pressable
                    key={preset.label}
                    onPress={() => applyPreset(preset.days)}
                    className="min-h-[44px] flex-1 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-2"
                  >
                    <Text className="font-sans-medium text-xs text-zinc-100">{preset.label}</Text>
                  </Pressable>
                ))}
              </View>

              <View className="flex-row gap-2">
                <View className="flex-1">
                  <Text className="mb-1 font-sans text-xs text-zinc-400">Mulai</Text>
                  <TextInput
                    className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3 font-mono text-xs text-zinc-100"
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.zinc[500]}
                  />
                </View>
                <View className="flex-1">
                  <Text className="mb-1 font-sans text-xs text-zinc-400">Sampai</Text>
                  <TextInput
                    className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3 font-mono text-xs text-zinc-100"
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.zinc[500]}
                  />
                </View>
              </View>

              <View className="mt-3">
                <View className="mb-1 flex-row items-center">
                  <Search size={14} color={colors.zinc[400]} strokeWidth={2} />
                  <Text className="ml-1.5 font-sans text-xs text-zinc-400">
                    Cari judul atau keterangan
                  </Text>
                </View>
                <TextInput
                  className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-950 px-3 font-sans text-sm text-zinc-100"
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Contoh: SW-420, Terkunci, Auto-off"
                  placeholderTextColor={colors.zinc[500]}
                  maxLength={100}
                />
              </View>

              <View className="mt-3">
                <View className="mb-2 flex-row items-center">
                  <Filter size={14} color={colors.zinc[400]} strokeWidth={2} />
                  <Text className="ml-1.5 font-sans text-xs text-zinc-400">Tipe Kejadian</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {eventTypes.map((type) => {
                    const active = selectedTypes.includes(type);
                    const meta = EVENT_META[type];
                    return (
                      <Pressable
                        key={type}
                        onPress={() => toggleType(type)}
                        className={`min-h-[44px] justify-center rounded-xl border px-3 ${
                          active ? meta.boxClass : "border-zinc-800 bg-zinc-950"
                        }`}
                      >
                        <Text
                          className={`font-sans-medium text-xs ${
                            active ? meta.textClass : "text-zinc-400"
                          }`}
                        >
                          {meta.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {logsQuery.validationError ? (
                <View className="mt-3 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3">
                  <Text className="font-sans text-xs text-rose-400">
                    {logsQuery.validationError}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          !activeDevice ? (
            <View className="items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <Text className="font-sans text-sm text-zinc-400">
                Pilih atau daftarkan perangkat pada tab Dashboard terlebih dahulu.
              </Text>
            </View>
          ) : logsQuery.isLoading ? (
            <View className="items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
              <ActivityIndicator color={colors.emerald[400]} />
              <Text className="mt-3 font-sans text-sm text-zinc-400">
                Memuat riwayat log...
              </Text>
            </View>
          ) : logsQuery.isError ? (
            <View className="rounded-2xl border border-rose-500/40 bg-zinc-900 p-5">
              <Text className="font-sans-semibold text-sm text-rose-400">
                Gagal memuat riwayat aktivitas.
              </Text>
              <Pressable
                onPress={() => {
                  void logsQuery.refetch();
                }}
                className="mt-3 min-h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4"
              >
                <Text className="font-sans-bold text-sm text-zinc-950">Coba Lagi</Text>
              </Pressable>
            </View>
          ) : (
            <View className="items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <Text className="font-sans-semibold text-sm text-zinc-100">
                Tidak ada aktivitas pada rentang ini
              </Text>
              <Text className="mt-1 text-center font-sans text-xs text-zinc-400">
                Ubah rentang tanggal, tipe kejadian, atau kata kunci pencarian.
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          logsQuery.hasNextPage ? (
            <Pressable
              onPress={() => {
                void logsQuery.fetchNextPage();
              }}
              disabled={logsQuery.isFetchingNextPage}
              className="mt-2 min-h-[48px] items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 px-4 disabled:opacity-60"
            >
              {logsQuery.isFetchingNextPage ? (
                <ActivityIndicator color={colors.emerald[400]} />
              ) : (
                <Text className="font-sans-semibold text-sm text-zinc-100">
                  Muat Lebih Banyak
                </Text>
              )}
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}
