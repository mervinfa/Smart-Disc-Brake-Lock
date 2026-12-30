import { SafeAreaView } from "react-native-safe-area-context";
import { TriggerChartScreen } from "@/features/charts";

export default function GrafikTab() {
  return (
    <SafeAreaView className="flex-1 bg-zinc-950" edges={["top"]}>
      <TriggerChartScreen />
    </SafeAreaView>
  );
}
