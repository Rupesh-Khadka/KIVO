import type { CSSProperties } from "react";

export const WIDGET_COLORS = [
  "blue",
  "indigo",
  "violet",
  "pink",
  "red",
  "orange",
  "green",
] as const;
export type WidgetColor = (typeof WIDGET_COLORS)[number];

export const WIDGET_POSITIONS = ["bottom-left", "bottom-right"] as const;
export type WidgetPosition = (typeof WIDGET_POSITIONS)[number];

/** The owner's accent choices (PRD D-9). White text meets WCAG AA on all of them. */
export const WIDGET_COLOR_HEX: Record<WidgetColor, string> = {
  blue: "#2563eb",
  indigo: "#4f46e5",
  violet: "#7c3aed",
  pink: "#db2777",
  red: "#dc2626",
  orange: "#c2410c",
  green: "#15803d",
};

/** Sets the accent variables the widget components read (`--widget-accent*`). */
export function widgetThemeStyle(color: WidgetColor): CSSProperties {
  return {
    "--widget-accent": WIDGET_COLOR_HEX[color],
    "--widget-accent-foreground": "#ffffff",
  } as CSSProperties;
}
