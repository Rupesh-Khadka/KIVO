import type { CSSProperties, ReactNode } from "react";
import { AvatarsIcon, DualPillIcon, InstallTileIcon } from "./icons";

// Product promises from PRD.md §3 and §5, not usage numbers: v1 has no customers yet.
const STATS: { icon: ReactNode; label: string; d: string }[] = [
  {
    icon: <DualPillIcon className="size-(--stat-icon) shrink-0" />,
    label: "Answers only from your knowledge base",
    d: "1.12s",
  },
  {
    icon: <InstallTileIcon className="size-(--stat-icon) shrink-0" />,
    label: "One snippet, live in under 10 minutes",
    d: "1.28s",
  },
  {
    icon: (
      <AvatarsIcon className="h-(--stat-wide-h) w-(--stat-wide-w) shrink-0" />
    ),
    label: "Hands off to you when it isn't sure",
    d: "1.44s",
  },
];

export function Stats() {
  return (
    <footer className="flex items-center justify-between gap-6 px-(--stats-x) pb-[max(var(--stats-y),env(safe-area-inset-bottom))] text-(--stat) max-[900px]:flex-col max-[900px]:justify-center max-[900px]:gap-4">
      {STATS.map((stat) => (
        <div
          key={stat.label}
          className="appear appear--stat inline-flex items-center gap-3.5 text-(length:--stat-size) tracking-[-0.015em] whitespace-nowrap max-[900px]:whitespace-normal"
          style={{ "--d": stat.d } as CSSProperties}
        >
          {stat.icon}
          {stat.label}
        </div>
      ))}
    </footer>
  );
}
