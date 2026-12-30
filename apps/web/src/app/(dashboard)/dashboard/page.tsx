import { redirect } from "next/navigation";
import { createServerSupabase, requireUser } from "@/lib/supabase";
import { DEVICE_COLUMNS, type DeviceRow } from "@/lib/types";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user) {
    redirect("/login");
  }
  const supabase = await createServerSupabase();

  const { data } = await supabase
    .from("devices")
    .select(DEVICE_COLUMNS)
    .order("updated_at", { ascending: false });

  return (
    <DashboardClient
      initialDevices={(data ?? []) as DeviceRow[]}
      userEmail={user.email ?? ""}
    />
  );
}
