import type { Metadata } from "next";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { AppShell } from "@/components/app/app-shell";
import { DashboardHome } from "@/components/app/dashboard-home";
import { SignOutButton } from "@/components/app/sign-out-button";
import { requireOwner } from "@/lib/auth/gate";
import { getQueryClient, serverOrpc } from "@/lib/orpc/server";

export const metadata: Metadata = { title: "Dashboard · KIVO" };

async function DashboardGate() {
  await requireOwner();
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
    <AppShell actions={<SignOutButton />}>
      <div className="mx-auto w-full max-w-3xl">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardGate />
        </Suspense>
      </div>
    </AppShell>
  ); 
}
