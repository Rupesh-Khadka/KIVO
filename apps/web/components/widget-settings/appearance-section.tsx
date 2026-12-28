import {
  AGENT_NAME_MAX_LENGTH,
  WIDGET_COLORS,
  WIDGET_POSITIONS,
  type WidgetColor,
  type WidgetPosition,
  type WidgetSettings,
  type WidgetSettingsUpdate,
} from "@kivo/shared/widget";
import type { CSSProperties } from "react";
import { FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  WIDGET_COLOR_HEX,
  widgetThemeStyle,
} from "@/components/widget/widget-theme";
import { cn } from "@/lib/utils";
import { AvatarField } from "./avatar-field";
import { SettingsRow, SettingsSection } from "./settings-section";

const COLOR_LABELS: Record<WidgetColor, string> = {
  blue: "Blue",
  indigo: "Indigo",
  violet: "Violet",
  pink: "Pink",
  red: "Red",
  orange: "Orange",
  green: "Green",
};

const POSITION_LABELS: Record<WidgetPosition, string> = {
  "bottom-left": "Bottom left",
  "bottom-right": "Bottom right",
};

export function AppearanceSection({
  settings,
  avatarUrl,
  avatarBusy,
  onAvatarSelect,
  onAvatarRemove,
  onChange,
}: {
  settings: WidgetSettings;
  avatarUrl: string;
  avatarBusy: boolean;
  onAvatarSelect: (file: File) => void;
  onAvatarRemove: () => void;
  onChange: (change: WidgetSettingsUpdate) => void;
}) {
  const { agentName, color, position } = settings;

  return (
    <SettingsSection
      id="appearance"
      title="Appearance"
      description="How the widget looks on your website."
    >
      <SettingsRow
        label="Agent name"
        htmlFor="agent-name"
        description="Shown at the top of the widget and next to the agent's messages."
      >
        <Input
          id="agent-name"
          className="h-9"
          autoComplete="off"
          maxLength={AGENT_NAME_MAX_LENGTH}
          value={agentName}
          onChange={(event) => onChange({ agentName: event.target.value })}
        />
      </SettingsRow>

      <SettingsRow
        label="Agent avatar"
        description="Shown next to the agent's messages. Optional."
      >
        <AvatarField
          agentName={agentName}
          avatarUrl={avatarUrl}
          hasImage={settings.agentAvatarUrl !== null}
          busy={avatarBusy}
          onSelect={onAvatarSelect}
          onRemove={onAvatarRemove}
        />
      </SettingsRow>

      <SettingsRow
        label="Accent color"
        description="Used for the header, the launcher and visitor messages."
      >
        <RadioGroup
          aria-label="Accent color"
          value={color}
          onValueChange={(next: WidgetColor) => onChange({ color: next })}
          className="flex flex-wrap gap-3"
        >
          {WIDGET_COLORS.map((option) => (
            <RadioGroupItem
              key={option}
              value={option}
              aria-label={COLOR_LABELS[option]}
              title={COLOR_LABELS[option]}
              style={{ "--swatch": WIDGET_COLOR_HEX[option] } as CSSProperties}
              className={cn(
                "size-8 border-0 bg-(--swatch) outline-offset-2 outline-(--swatch) transition-transform duration-150 ease-out hover:scale-105 active:scale-95 data-checked:bg-(--swatch) data-checked:outline-2 data-checked:outline-solid dark:bg-(--swatch) dark:data-checked:bg-(--swatch)",
                "[&_[data-slot=radio-group-indicator]_span]:size-2.5 [&_[data-slot=radio-group-indicator]_span]:bg-white",
              )}
            />
          ))}
        </RadioGroup>
        <FieldDescription>
          {COLOR_LABELS[color]}, with white text so it stays readable.
        </FieldDescription>
      </SettingsRow>

      <SettingsRow
        label="Position"
        description="Which corner of the page the launcher sits in."
      >
        <RadioGroup
          aria-label="Position"
          value={position}
          onValueChange={(next: WidgetPosition) => onChange({ position: next })}
          className="grid grid-cols-2 gap-3"
          style={widgetThemeStyle(color)}
        >
          {WIDGET_POSITIONS.map((option) => (
            <label
              key={option}
              htmlFor={`position-${option}`}
              className="ring-foreground/10 hover:bg-muted/50 has-focus-visible:ring-ring has-data-checked:bg-muted/60 has-data-checked:ring-foreground flex cursor-pointer flex-col gap-2.5 rounded-xl p-2 ring-1 transition-colors duration-150 has-focus-visible:ring-2 has-data-checked:ring-2"
            >
              <PositionIllustration position={option} />
              <span className="flex items-center justify-between gap-2 px-0.5 pb-0.5 text-sm font-medium">
                {POSITION_LABELS[option]}
                <RadioGroupItem id={`position-${option}`} value={option} />
              </span>
            </label>
          ))}
        </RadioGroup>
      </SettingsRow>
    </SettingsSection>
  );
}

/** A tiny page with the widget docked in the corner, in the chosen accent color. */
function PositionIllustration({ position }: { position: WidgetPosition }) {
  const end = position === "bottom-right";
  return (
    <span
      aria-hidden
      className="bg-muted ring-foreground/10 relative block aspect-[2/1] w-full overflow-hidden rounded-md ring-1"
    >
      <span
        className={cn(
          "absolute top-3 flex w-1/3 flex-col gap-1.5",
          end ? "left-3" : "right-3 items-end",
        )}
      >
        <span className="bg-foreground/15 h-1.5 w-3/5 rounded-full" />
        <span className="bg-foreground/8 h-1 w-full rounded-full" />
        <span className="bg-foreground/8 h-1 w-4/5 rounded-full" />
      </span>
      <span
        className={cn(
          "absolute top-[12%] bottom-2 flex w-[30%] flex-col gap-1",
          end ? "right-2 items-end" : "left-2 items-start",
        )}
      >
        <span className="bg-card ring-foreground/15 flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-md shadow-sm ring-1">
          <span className="h-[18%] shrink-0 bg-(--widget-accent)" />
          <span className="bg-foreground/15 mx-[10%] mt-[9%] h-[6%] w-1/2 rounded-full" />
          <span className="bg-foreground/10 mx-[10%] mt-[6%] h-[6%] w-3/4 rounded-full" />
          <span className="bg-foreground/8 mx-[8%] mt-auto mb-[8%] h-[10%] rounded-sm" />
        </span>
        <span className="aspect-square h-[16%] max-h-5 shrink-0 rounded-full bg-(--widget-accent) shadow-sm" />
      </span>
    </span>
  );
}
