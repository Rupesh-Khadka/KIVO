import type { Metadata } from "next";
import { WidgetSettingsScreen } from "@/components/widget-settings/widget-settings-screen";

export const metadata: Metadata = { title: "Home · KIVO" };

export default function HomePage() {
  return <WidgetSettingsScreen />;
}
