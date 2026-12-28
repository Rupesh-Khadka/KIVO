import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Inbox } from "@/components/inbox/inbox";
import { getQueryClient, serverOrpc } from "@/lib/orpc/server";

export const metadata: Metadata = { title: "Inbox · KIVO" };

async function InboxData() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    serverOrpc.conversations.list.queryOptions({ input: { search: "" } }),
  );
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Inbox />
    </HydrationBoundary>
  );
}

export default function InboxPage() {
  // <Suspense>: reads the session, and the open conversation from the URL.
  return (
    <Suspense fallback={null}>
      <InboxData />
    </Suspense>
  );
}
