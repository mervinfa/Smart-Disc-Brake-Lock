import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { BarChart, LineChart } from "react-native-gifted-charts";
import { AlertCircle, BarChart3, Calendar, RefreshCw } from "lucide-react-native";
import { colors } from "@smart-disc-lock/shared";
import { useDevices } from "@/features/dashboard";
import { useSelectedDevice } from "@/lib/selected-device";
import { shiftWibDate, toWibDateString } from "@/lib/wib-date";
import { useTriggerSeries } from "../hooks";
import type { ChartPoint } from "../utils";

export function TriggerChartScreen() {
  const { selectedDeviceId } = useSelectedDevice();
  const devicesQuery = useDevices();
  const devices = devicesQuery.data ?? [];
  const activeDevice =
    devices.find((d) => d.id === selectedDeviceId) ?? devices[0] ?? null;

  const today = useMemo(() => toWibDateString(), []);
  const [startDate, setStartDate] = useState(() => shiftWibDate(today, -6));
  const [endDate, setEndDate] = useState(() => today);
  const [selectedPoint, setSelectedPoint] = useState<ChartPoint | null>(null);

  const seriesQuery = useTriggerSeries({
    deviceId: activeDevice?.id ?? null,
    startDate,
    endDate,
  });

  const points = seriesQuery.data?.points ?? [];
  const mode = seriesQuery.data?.mode ?? "hour";
  const truncated = seriesQuery.data?.truncated ?? false;

  function applyPreset(daysBack: number) {
    const nowWib = toWibDateString();
    setEndDate(nowWib);
    setStartDate(shiftWibDate(nowWib, -daysBack));
    setSelectedPoint(null);
  }

  const barChartData = useMemo(
    () =>
      points.map((point) => ({
        stacks: [
          {
            value: point.locked,
            color: colors.emerald[500],
            onPress: () => setSelectedPoint(point),
          },
          {
            value: point.unlocked,
            color: colors.sky[500],
            marginBottom: point.locked > 0 ? 1 : 0,
            onPress: () => setSelectedPoint(point),
          },
          {
            value: point.alarmOn,
            color: colors.rose[500],
            marginBottom: point.locked > 0 || point.unlocked > 0 ? 1 : 0,
            onPress: () => setSelectedPoint(point),
          },
        ],
        label: `${point.dateLine}\n${point.timeLine}`,
      })),
    [points]
  );

  const rawDotData = useMemo(
    () =>
      points.map((point) => {
        const isAlarm = point.alarmOn > 0;
        const isUnlocked = point.unlocked > 0;
        const laneValue = isAlarm ? 3 : isUnlocked ? 2 : 1;
        const dotColor = isAlarm
          ? colors.rose[500]
          : isUnlocked
            ? colors.sky[500]
            : colors.emerald[500];

        return {
          value: laneValue,
          label: `${point.dateLine}\n${point.timeLine}`,
          dataPointColor: dotColor,
          dataPointRadius: 6,
          onPress: () => setSelectedPoint(point),
        };
      }),
    [points]
  );

  const modeLabel =
    mode === "raw"
      ? "Titik per kejadian (1 sampai 2 hari)"
      : mode === "hour"
        ? "Batang agregasi per jam WIB (3 sampai 14 hari)"
        : "Batang agregasi per hari WIB (15 sampai 92 hari)";

  return (
    <ScrollView
      className="flex-1 bg-zinc-950"
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
    >
      <View className="mb-3 flex-row items-center justify-between">
        <View>
          <Text className="font-sans-bold text-xl text-zinc-100">Grafik Aktivitas</Text>
          <Text className="font-sans text-xs text-zinc-400">
            {activeDevice ? activeDevice.device_name : "Belum ada perangkat"} (WIB)
          </Text>
        </View>
        <Pressable
          onPress={() => {
            void seriesQuery.refetch();
          }}
          className="h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900"
          accessibilityLabel="Muat ulang grafik"
        >
          <RefreshCw size={18} color={colors.zinc[400]} strokeWidth={2} />
        </Pressable>
      </View>

      <View className="mb-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <View className="mb-3 flex-row items-center gap-2">
          <Calendar size={15} color={colors.zinc[400]} strokeWidth={2} />
          <Text className="font-sans-medium text-xs uppercase tracking-wider text-zinc-400">
            Rentang Grafik (WIB, maks 92 hari)
          </Text>
        </View>

        <View className="mb-3 flex-row gap-2">
          {[
            { label: "2 Hari", days: 1 },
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

        {seriesQuery.validationError ? (
          <View className="mt-3 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3">
            <Text className="font-sans text-xs text-rose-400">
              {seriesQuery.validationError}
            </Text>
          </View>
        ) : null}
      </View>

      {truncated ? (
        <View className="mb-3 flex-row items-center rounded-xl border border-amber-500/40 bg-amber-500/15 p-3">
          <AlertCircle size={16} color={colors.amber[400]} strokeWidth={2} />
          <Text className="ml-2 flex-1 font-sans text-xs text-amber-400">
            Data terpotong pada 1000 kejadian. Persempit rentang tanggal untuk melihat seluruh
            detail.
          </Text>
        </View>
      ) : null}

      <View className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <View className="mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <BarChart3 size={16} color={colors.emerald[400]} strokeWidth={2} />
            <Text className="ml-2 font-sans-semibold text-sm text-zinc-100">
              Trigger Kunci dan Alarm
            </Text>
          </View>
        </View>

        <Text className="mb-3 font-sans text-xs text-zinc-400">{modeLabel}</Text>

        <View className="mb-4 flex-row flex-wrap gap-3">
          <View className="flex-row items-center">
            <View className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <Text className="ml-1.5 font-sans text-xs text-zinc-100">Terkunci (LOCKED)</Text>
          </View>
          <View className="flex-row items-center">
            <View className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            <Text className="ml-1.5 font-sans text-xs text-zinc-100">Terbuka (UNLOCKED)</Text>
          </View>
          <View className="flex-row items-center">
            <View className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <Text className="ml-1.5 font-sans text-xs text-zinc-100">Alarm (ALARM_ON)</Text>
          </View>
        </View>

        {!activeDevice ? (
          <View className="items-center py-8">
            <Text className="font-sans text-sm text-zinc-400">
              Pilih atau daftarkan perangkat di tab Dashboard terlebih dahulu.
            </Text>
          </View>
        ) : seriesQuery.isLoading ? (
          <View className="items-center py-10">
            <ActivityIndicator color={colors.emerald[400]} />
            <Text className="mt-3 font-sans text-sm text-zinc-400">Memuat grafik...</Text>
          </View>
        ) : seriesQuery.isError ? (
          <View className="items-center py-6">
            <Text className="font-sans-semibold text-sm text-rose-400">
              Gagal memuat grafik aktivitas.
            </Text>
            <Pressable
              onPress={() => {
                void seriesQuery.refetch();
              }}
              className="mt-3 min-h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4"
            >
              <Text className="font-sans-bold text-sm text-zinc-950">Coba Lagi</Text>
            </Pressable>
          </View>
        ) : points.length === 0 ? (
          <View className="items-center py-8">
            <Text className="font-sans-semibold text-sm text-zinc-100">
              Belum ada data trigger
            </Text>
            <Text className="mt-1 text-center font-sans text-xs text-zinc-400">
              Tidak ada kejadian LOCKED, UNLOCKED, atau ALARM_ON pada rentang ini.
            </Text>
          </View>
        ) : mode === "raw" ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <LineChart
                data={rawDotData}
                thickness={0}
                color="transparent"
                spacing={64}
                initialSpacing={28}
                maxValue={3}
                noOfSections={3}
                yAxisLabelTexts={["", "LOCK", "OPEN", "ALARM"]}
                xAxisThickness={1}
                yAxisThickness={1}
                xAxisColor={colors.zinc[800]}
                yAxisColor={colors.zinc[800]}
                rulesColor={colors.zinc[800]}
                yAxisTextStyle={{
                  color: colors.zinc[400],
                  fontSize: 9,
                  fontFamily: "JetBrainsMono_500Medium",
                }}
                xAxisLabelTextStyle={{
                  color: colors.zinc[400],
                  fontSize: 9,
                  fontFamily: "JetBrainsMono_500Medium",
                  textAlign: "center",
                }}
                xAxisLabelsHeight={32}
                isAnimated={false}
              />
            </ScrollView>

            <Text className="mt-3 font-sans text-xs text-zinc-500">
              Ketuk titik kejadian untuk melihat waktu persis WIB dan detail aktivitas.
            </Text>
          </>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                stackData={barChartData}
                barWidth={26}
                spacing={24}
                noOfSections={4}
                xAxisThickness={1}
                yAxisThickness={1}
                xAxisColor={colors.zinc[800]}
                yAxisColor={colors.zinc[800]}
                rulesColor={colors.zinc[800]}
                yAxisTextStyle={{
                  color: colors.zinc[400],
                  fontSize: 10,
                  fontFamily: "JetBrainsMono_500Medium",
                }}
                xAxisLabelTextStyle={{
                  color: colors.zinc[400],
                  fontSize: 9,
                  fontFamily: "JetBrainsMono_500Medium",
                  textAlign: "center",
                }}
                xAxisLabelsHeight={32}
                isAnimated={false}
              />
            </ScrollView>

            <Text className="mt-3 font-sans text-xs text-zinc-500">
              Ketuk batang grafik untuk melihat waktu lengkap WIB dan jumlah kejadian.
            </Text>
          </>
        )}
      </View>

      {selectedPoint ? (
        <View className="mt-3 rounded-2xl border border-zinc-700 bg-zinc-900 p-4">
          <Text className="font-sans-medium text-xs text-zinc-400">
            {mode === "raw" ? "Waktu Kejadian (WIB)" : "Awal Bucket (WIB)"}
          </Text>
          <Text className="mt-1 font-mono-bold text-sm text-zinc-100">
            {selectedPoint.fullWib}
          </Text>
          {selectedPoint.rawTitle ? (
            <Text className="mt-1 font-sans text-xs text-zinc-400">
              {selectedPoint.rawTitle}
            </Text>
          ) : null}
          <View className="mt-3 flex-row justify-between">
            <Text className="font-mono text-xs text-emerald-400">
              LOCKED: {selectedPoint.locked}
            </Text>
            <Text className="font-mono text-xs text-sky-400">
              UNLOCKED: {selectedPoint.unlocked}
            </Text>
            <Text className="font-mono text-xs text-rose-400">
              ALARM_ON: {selectedPoint.alarmOn}
            </Text>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
