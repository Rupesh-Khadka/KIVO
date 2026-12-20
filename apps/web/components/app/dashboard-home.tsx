"use client";

import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/lib/orpc/client";

/** Placeholder dashboard: workspace and owner from `me.get` (hydrated from SSR). */
export function DashboardHome() {
  const { data, isError } = useQuery(orpc.me.get.queryOptions());

  if (isError) {
    return (
      <p role="alert" className="text-destructive text-sm">
        We couldn&apos;t load your workspace. Reload the page to try again.
      </p>
    );
  }
  if (!data) return null;

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold tracking-tight">
        {data.workspace.name}
      </h1>
      <p className="text-muted-foreground text-sm">
        Signed in as {data.user.name} ({data.user.email}). Conversations,
        knowledge base and widget settings will live here.
      </p>
    </div>
  );
}
