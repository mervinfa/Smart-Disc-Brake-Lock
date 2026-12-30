import { SafeAreaView } from "react-native-safe-area-context";
import { DashboardScreen } from "@/features/dashboard";

export default function DashboardTab() {
  return (
    <SafeAreaView className="flex-1 bg-zinc-950" edges={["top"]}>
      <DashboardScreen />
    </SafeAreaView>
  );
}
