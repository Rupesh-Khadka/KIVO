import type { Metadata } from "next";
import { Suspense } from "react";
import { Inbox } from "@/components/inbox/inbox";

export const metadata: Metadata = { title: "Inbox · KIVO" };

export default function InboxPage() {
  // <Suspense>: the open conversation comes from the URL's query.
  return (
    <Suspense fallback={null}>
      <Inbox />
    </Suspense>
  );
}
