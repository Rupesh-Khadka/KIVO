import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { AdminHeader } from "@/components/app/admin-header";
import {
  AdminSidebar,
  AdminSidebarFrame,
} from "@/components/app/admin-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getQueryClient, serverOrpc } from "@/lib/orpc/server";

async function SidebarData() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(serverOrpc.me.get.queryOptions());
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AdminSidebar />
    </HydrationBoundary>
  );
}

/**
 * Sidebar frame for the owner's pages. Access is settled by the parent
 * `(user)` layout. The content area is locked to the viewport and scrolls
 * inside, so the inbox can fill it.
 */
export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Suspense fallback={<AdminSidebarFrame />}>
          <SidebarData />
        </Suspense>
        <SidebarInset className="h-svh min-w-0 overflow-hidden md:peer-data-[variant=inset]:h-[calc(100svh-1rem)]">
          <AdminHeader />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
