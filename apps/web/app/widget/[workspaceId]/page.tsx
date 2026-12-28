import { findWidgetSettings } from "@kivo/database";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { VisitorWidget } from "@/components/widget/visitor-widget";
import { WIDGET_COLOR_HEX } from "@/components/widget/widget-theme";
import { avatarUrl } from "@/lib/storage/avatar";
import { generatedAgentAvatarUrl } from "@/lib/widget/agent-avatar";

export const metadata: Metadata = {
  title: "Chat",
  robots: { index: false },
};

/**
 * The page inside the widget iframe. `proxy.ts` decides which websites may
 * frame it, and `widget.start` checks the site again before a chat begins.
 */
export default function WidgetPage(props: PageProps<"/widget/[workspaceId]">) {
  return (
    <>
      {/* Next's development badge would cover the message box. */}
      <style>{"nextjs-portal { display: none; }"}</style>
      <Suspense fallback={null}>
        <Widget {...props} />
      </Suspense>
    </>
  );
}

async function Widget({
  params,
  searchParams,
}: PageProps<"/widget/[workspaceId]">) {
  await connection(); // Always the current settings, never prerendered.
  const [{ workspaceId }, { host }] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(workspaceId).success) notFound();
  const settings = await findWidgetSettings(workspaceId);
  if (!settings) notFound();
  const { agentName, agentAvatarKey, color, position, greeting } = settings;

  return (
    <VisitorWidget
      workspaceId={workspaceId}
      host={typeof host === "string" ? host : ""}
      appearance={{
        agentName,
        agentAvatarUrl: agentAvatarKey
          ? avatarUrl(agentAvatarKey)
          : generatedAgentAvatarUrl(agentName, WIDGET_COLOR_HEX[color]),
        color,
        position,
        greeting,
        // Needs a knowledge base source, and there is no knowledge base yet.
        agentOn: false,
        suggestedQuestions: [],
      }}
    />
  );
}
