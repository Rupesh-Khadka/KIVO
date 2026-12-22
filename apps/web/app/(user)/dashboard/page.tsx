import type { Metadata } from "next";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { DashboardHome } from "@/components/app/dashboard-home";
import { getQueryClient, serverOrpc } from "@/lib/orpc/server";

export const metadata: Metadata = { title: "Dashboard · KIVO" };

/**
 * Prefetches `me.get` for hydration. Access is settled by the `(user)`
 * layout (signed in, verified, has a workspace); `ownerProcedure`
 * checks again.
 */
async function DashboardData() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(serverOrpc.me.get.queryOptions());
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardHome />
    </HydrationBoundary>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="bg-muted h-7 w-48 animate-pulse rounded-md" />
      <div className="bg-muted h-4 w-64 animate-pulse rounded-md" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData />
      </Suspense>
    </div>
  );
}
