import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  WidgetSettingsScreen,
  WidgetSettingsSkeleton,
} from "@/components/widget-settings/widget-settings-screen";
import { getQueryClient, serverOrpc } from "@/lib/orpc/server";

export const metadata: Metadata = { title: "Home · KIVO" };

async function HomeData() {
  const queryClient = getQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(serverOrpc.widget.getSettings.queryOptions()),
    queryClient.prefetchQuery(serverOrpc.me.get.queryOptions()),
  ]);
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WidgetSettingsScreen />
    </HydrationBoundary>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<WidgetSettingsSkeleton />}>
      <HomeData />
    </Suspense>
  );
}
