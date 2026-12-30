import { Tabs } from "expo-router";
import { BarChart3, ClipboardList, Shield } from "lucide-react-native";
import { colors } from "@smart-disc-lock/shared";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.emerald[400],
        tabBarInactiveTintColor: colors.zinc[400],
        tabBarStyle: {
          backgroundColor: colors.zinc[900],
          borderTopColor: colors.zinc[800],
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: "Inter_500Medium",
          fontSize: 11,
        },
        sceneStyle: {
          backgroundColor: colors.zinc[950],
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Shield size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: "Log",
          tabBarIcon: ({ color, size }) => (
            <ClipboardList size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="grafik"
        options={{
          title: "Grafik",
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
    </Tabs>
  );
}
