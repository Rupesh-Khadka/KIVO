"use client";

import { useMemo, useState } from "react";
import { WIDGET_COLOR_HEX } from "@/components/widget/widget-theme";
import { generatedAgentAvatarUrl } from "@/lib/widget/agent-avatar";
import { AppearanceSection } from "./appearance-section";
import { DomainsSection } from "./domains-section";
import { InstallSection } from "./install-section";
import { MessagesSection } from "./messages-section";
import {
  SAMPLE_QUESTIONS,
  SAMPLE_SETTINGS,
  SAMPLE_SNIPPET,
  type WidgetSettings,
} from "./sample-widget";
import { SetupProgress, type SetupStep } from "./setup-progress";
import { WidgetPreview } from "./widget-preview";

/**
 * Home: widget settings beside a live preview. UI only for now: edits live in
 * local state so the preview reacts, and are lost on reload.
 */
export function WidgetSettingsScreen() {
  const [settings, setSettings] = useState(SAMPLE_SETTINGS);
  const update = (change: Partial<WidgetSettings>) =>
    setSettings((current) => ({ ...current, ...change }));

  const agentName = settings.agentName.trim() || SAMPLE_SETTINGS.agentName;
  const generatedAvatarUrl = useMemo(
    () => generatedAgentAvatarUrl(agentName, WIDGET_COLOR_HEX[settings.color]),
    [agentName, settings.color],
  );

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const avatarUrl = imageUrl ?? generatedAvatarUrl;
  function changeImage(file: File | null) {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(file && URL.createObjectURL(file));
  }

  const setupSteps: SetupStep[] = [
    // No knowledge base page or install detection yet, so these two stay open.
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
      done: false,
    },
  ];

  return (
    <div className="@container flex flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex max-w-xl flex-col gap-1.5">
        <h2 className="text-3xl font-semibold tracking-[-0.04em]">Widget</h2>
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
            hasImage={imageUrl !== null}
            onAvatarSelect={changeImage}
            onAvatarRemove={() => changeImage(null)}
            onChange={update}
          />
          <MessagesSection
            greeting={settings.greeting}
            questions={SAMPLE_QUESTIONS}
            onGreetingChange={(greeting) => update({ greeting })}
          />
          <DomainsSection
            domains={settings.allowedDomains}
            onChange={(allowedDomains) => update({ allowedDomains })}
          />
          <InstallSection snippet={SAMPLE_SNIPPET} />
        </div>
        <WidgetPreview
          appearance={{
            agentName,
            agentAvatarUrl: avatarUrl,
            color: settings.color,
            position: settings.position,
            greeting: settings.greeting.trim() || SAMPLE_SETTINGS.greeting,
            suggestedQuestions: SAMPLE_QUESTIONS,
          }}
          domain={settings.allowedDomains[0] ?? "yourwebsite.com"}
          className="mx-auto w-full max-w-[25rem] @5xl:sticky @5xl:top-6 @5xl:mx-0"
        />
      </div>
    </div>
  );
}
