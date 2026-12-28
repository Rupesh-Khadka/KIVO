import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { WidgetAppearance } from "@/components/widget/types";
import { widgetThemeStyle } from "@/components/widget/widget-theme";
import { WidgetComposer } from "@/components/widget/widget-composer";
import {
  greetingMessage,
  WidgetWindow,
} from "@/components/widget/widget-window";
import { cn } from "@/lib/utils";
import { previewConversation } from "./preview-conversation";

const PREVIEW_STATES = [
  { value: "start", label: "New visitor" },
  { value: "conversation", label: "After a message" },
] as const;

export function WidgetPreview({
  appearance,
  domain,
  ownerName,
  className,
}: {
  appearance: WidgetAppearance;
  domain: string;
  ownerName: string;
  className?: string;
}) {
  const [state, setState] = useState<string>("start");

  return (
    <section
      aria-labelledby="widget-preview-title"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h2
          id="widget-preview-title"
          className="text-base font-semibold tracking-[-0.01em]"
        >
          Preview
        </h2>
        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={0}
          value={[state]}
          // Pressing the active option again would clear it; keep one selected.
          onValueChange={([next]) => next && setState(next)}
          aria-label="Preview state"
        >
          {PREVIEW_STATES.map(({ value, label }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="aria-pressed:bg-accent"
            >
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div
        style={widgetThemeStyle(appearance.color)}
        className="bg-card ring-foreground/10 flex h-[min(680px,calc(100svh-11rem))] min-h-[520px] flex-col overflow-hidden rounded-xl ring-1"
      >
        <div className="bg-muted/40 flex shrink-0 items-center gap-3 border-b px-3.5 py-2.5">
          <span aria-hidden className="flex w-9 gap-1">
            <span className="bg-foreground/25 size-[5px] rounded-full" />
            <span className="bg-foreground/25 size-[5px] rounded-full" />
            <span className="bg-foreground/25 size-[5px] rounded-full" />
          </span>
          <p className="bg-background text-muted-foreground ring-foreground/10 min-w-0 flex-1 truncate rounded-md px-3 py-1 text-center text-xs ring-1">
            {domain}
          </p>
          <span className="w-9" aria-hidden />
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden bg-(--widget-accent)/[0.06]">
          <PagePlaceholder />
          <div
            className={cn(
              "absolute inset-4 flex flex-col justify-end gap-3",
              appearance.position === "bottom-right"
                ? "items-end"
                : "items-start",
            )}
          >
            <WidgetWindow
              appearance={appearance}
              status={
                state === "conversation"
                  ? "You're chatting with a person"
                  : "Send us a message"
              }
              messages={[
                greetingMessage(appearance.greeting),
                ...(state === "conversation"
                  ? previewConversation(ownerName)
                  : []),
              ]}
              composer={
                <div inert>
                  <WidgetComposer />
                </div>
              }
              className="ring-foreground/10 min-h-0 w-full max-w-[360px] flex-1 rounded-xl shadow-2xl ring-1 shadow-black/15 dark:shadow-black/50"
            />
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-(--widget-accent) text-(--widget-accent-foreground) shadow-[0_8px_28px_-4px_color-mix(in_oklch,var(--widget-accent)_65%,transparent)]"
            >
              <ChevronDownIcon className="size-6" />
            </span>
          </div>
        </div>
      </div>
      <p className="text-muted-foreground px-0.5 text-xs">
        This is the widget visitors see, updated as you change settings.
      </p>
    </section>
  );
}

/** Grey blocks that stand in for the customer's page behind the widget. */
function PagePlaceholder() {
  return (
    <div aria-hidden className="flex flex-col gap-4 p-6 opacity-70">
      <div className="bg-foreground/8 h-5 w-2/5 rounded-md" />
      <div className="flex flex-col gap-2">
        <div className="bg-foreground/6 h-2.5 w-full rounded-full" />
        <div className="bg-foreground/6 h-2.5 w-11/12 rounded-full" />
        <div className="bg-foreground/6 h-2.5 w-3/4 rounded-full" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-foreground/6 h-20 rounded-lg" />
        <div className="bg-foreground/6 h-20 rounded-lg" />
        <div className="bg-foreground/6 h-20 rounded-lg" />
      </div>
      <div className="flex flex-col gap-2">
        <div className="bg-foreground/6 h-2.5 w-10/12 rounded-full" />
        <div className="bg-foreground/6 h-2.5 w-full rounded-full" />
      </div>
    </div>
  );
}
