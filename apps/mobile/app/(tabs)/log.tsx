import { SafeAreaView } from "react-native-safe-area-context";
import { LogListScreen } from "@/features/logs";

export default function LogTab() {
  return (
    <SafeAreaView className="flex-1 bg-zinc-950" edges={["top"]}>
      <LogListScreen />
    </SafeAreaView>
  );
}
