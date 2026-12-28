"use client";

import { DEFAULT_GREETING, defaultAgentName } from "@kivo/shared/widget";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { LoadError } from "@/components/app/load-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WIDGET_COLOR_HEX } from "@/components/widget/widget-theme";
import {
  type SaveStatus,
  useWidgetSettings,
} from "@/hooks/use-widget-settings";
import { orpc } from "@/lib/orpc/client";
import { generatedAgentAvatarUrl } from "@/lib/widget/agent-avatar";
import { AppearanceSection } from "./appearance-section";
import { DomainsSection } from "./domains-section";
import { InstallSection } from "./install-section";
import { MessagesSection } from "./messages-section";
import { SetupProgress, type SetupStep } from "./setup-progress";
import { WidgetPreview } from "./widget-preview";

/** Generated from the knowledge base, which doesn't exist yet. */
const SUGGESTED_QUESTIONS: readonly string[] = [];

function installSnippet(workspaceId: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `<script
  src="${new URL("/embed.js", appUrl)}"
  data-workspace="${workspaceId}"
  async
></script>`;
}

/** Home: widget settings beside a live preview. Changes save automatically. */
export function WidgetSettingsScreen() {
  const { query, status, update, retry, avatar } = useWidgetSettings();
  const { data: me } = useQuery(orpc.me.get.queryOptions());
  const settings = query.data;

  const agentName =
    settings?.agentName.trim() ||
    (me ? defaultAgentName(me.workspace.name) : "Agent");
  const color = settings?.color ?? "blue";
  const generatedAvatarUrl = useMemo(
    () => generatedAgentAvatarUrl(agentName, WIDGET_COLOR_HEX[color]),
    [agentName, color],
  );

  if (!settings) {
    return query.isError ? (
      <LoadError what="your widget settings" onRetry={() => query.refetch()} />
    ) : (
      <WidgetSettingsSkeleton />
    );
  }

  const avatarUrl = settings.agentAvatarUrl ?? generatedAvatarUrl;
  const setupSteps: SetupStep[] = [
    // There is no knowledge base page yet, so this one stays open.
    {
      label: "Add a source",
      hint: "Teach the agent what you know.",
      done: false,
    },
    {
      label: "Add an allowed domain",
      hint: "Choose where the widget loads.",
      href: "#domains",
      done: settings.allowedDomains.length > 0,
    },
    {
      label: "Install the snippet",
      hint: "Paste one line on your site.",
      href: "#install",
      done: settings.installed,
    },
  ];

  return (
    <div className="@container flex flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex max-w-xl flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-4">
          <h2 className="text-3xl font-semibold tracking-[-0.04em]">Widget</h2>
          <SaveIndicator status={status} onRetry={retry} />
        </div>
        <p className="text-muted-foreground text-sm">
          Choose how the widget looks and behaves on your website. The preview
          updates as you go, and changes save automatically.
        </p>
      </div>
      <SetupProgress steps={setupSteps} />

      <div className="grid gap-8 @5xl:grid-cols-[minmax(0,1fr)_25rem] @5xl:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <AppearanceSection
            settings={settings}
            avatarUrl={avatarUrl}
            avatarBusy={avatar.isPending}
            onAvatarSelect={(file) => avatar.mutate(file)}
            onAvatarRemove={() => avatar.mutate(null)}
            onChange={update}
          />
          <MessagesSection
            greeting={settings.greeting}
            questions={SUGGESTED_QUESTIONS}
            onGreetingChange={(greeting) => update({ greeting })}
          />
          <DomainsSection
            domains={settings.allowedDomains}
            onChange={(allowedDomains) => update({ allowedDomains })}
          />
          <InstallSection snippet={installSnippet(settings.id)} />
        </div>
        <WidgetPreview
          appearance={{
            agentName,
            agentAvatarUrl: avatarUrl,
            color: settings.color,
            position: settings.position,
            greeting: settings.greeting.trim() || DEFAULT_GREETING,
            agentOn: false,
            suggestedQuestions: SUGGESTED_QUESTIONS,
          }}
          domain={settings.allowedDomains[0] ?? "yourwebsite.com"}
          ownerName={me?.user.name ?? "You"}
          className="mx-auto w-full max-w-[25rem] @5xl:sticky @5xl:top-6 @5xl:mx-0"
        />
      </div>
    </div>
  );
}

function SaveIndicator({
  status,
  onRetry,
}: {
  status: SaveStatus;
  onRetry: () => void;
}) {
  return (
    <div
      role="status"
      className="text-muted-foreground flex h-7 items-center gap-2 text-xs"
    >
      {status === "saving" && "Saving…"}
      {status === "saved" && "All changes saved"}
      {status === "error" && (
        <>
          <span className="text-destructive">
            Your last changes aren&apos;t saved.
          </span>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </>
      )}
    </div>
  );
}

export function WidgetSettingsSkeleton() {
  return (
    <div
      aria-busy
      aria-label="Loading"
      className="flex flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8"
    >
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
