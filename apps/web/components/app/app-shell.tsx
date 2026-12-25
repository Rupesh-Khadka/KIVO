import type { ReactNode } from "react";
import { KivoMark } from "@/components/landing/kivo-mark";
import { ModeToggle } from "@/components/mode-toggle";

/** Flat frame for signed-in pages without the admin sidebar (onboarding). */
export function AppShell({
  actions,
  children,
}: {
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="bg-background text-foreground flex min-h-dvh flex-1 flex-col">
      <header className="border-border flex h-14 items-center justify-between gap-4 border-b px-4 sm:px-6">
        <div className="flex items-center gap-2 text-[15.5px] font-semibold tracking-[-0.03em]">
          <KivoMark className="text-primary size-6" />
          KIVO
        </div>
        <div className="flex items-center gap-2">
          <ModeToggle />
          {actions}
        </div>
      </header>
      <main className="flex flex-1 flex-col px-4 py-10 sm:px-6">
        {children}
      </main>
    </div>
  );
}
