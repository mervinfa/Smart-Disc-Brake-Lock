import { Stack } from "expo-router";
import { colors } from "@smart-disc-lock/shared";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.zinc[950] },
      }}
    />
  );
}
