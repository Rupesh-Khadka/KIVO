import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type SetupStep = {
  label: string;
  hint: string;
  /** Section on this page; omitted while the step's page doesn't exist. */
  href?: string;
  done: boolean;
};

/** Shows until every step is done. */
export function SetupProgress({ steps }: { steps: readonly SetupStep[] }) {
  const doneCount = steps.filter((step) => step.done).length;
  if (doneCount === steps.length) return null;
  const nextIndex = steps.findIndex((step) => !step.done);

  return (
    <section
      aria-label="Setup"
      className="bg-card ring-foreground/10 @container flex flex-col gap-3 rounded-xl p-1.5 ring-1"
    >
      <div className="flex items-center justify-between gap-4 px-3 pt-2">
        <p className="text-sm font-medium">Get your widget live</p>
        <p className="text-muted-foreground flex items-center gap-3 text-xs tabular-nums">
          <span aria-hidden className="flex items-center gap-1">
            {steps.map((step) => (
              <span
                key={step.label}
                className={cn(
                  "size-1.5 rounded-full",
                  step.done ? "bg-primary" : "bg-foreground/20",
                )}
              />
            ))}
          </span>
          {doneCount} of {steps.length} done
        </p>
      </div>
      <ol className="grid gap-1 @2xl:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.label}>
            {/* Without an href this is a plain, unfocusable placeholder link. */}
            <a
              href={step.href}
              className={cn(
                "[&[href]]:hover:bg-muted focus-visible:ring-ring/50 flex h-full items-start gap-3 rounded-lg p-3 transition-colors duration-150 outline-none focus-visible:ring-3",
                index === nextIndex && "bg-primary/8",
              )}
            >
              <span
                className={cn(
                  "mt-px grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-medium tabular-nums ring-1 ring-inset",
                  step.done
                    ? "bg-primary text-primary-foreground ring-primary"
                    : "text-muted-foreground ring-foreground/20",
                )}
              >
                {step.done ? (
                  <CheckIcon className="size-3" strokeWidth={3} aria-hidden />
                ) : (
                  index + 1
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span
                  className={cn(
                    "text-sm leading-tight font-medium",
                    step.done && "text-muted-foreground line-through",
                  )}
                >
                  {step.label}
                </span>
                <span className="text-muted-foreground text-xs">
                  {step.hint}
                </span>
                <span className="sr-only">
                  {step.done ? "(done)" : "(to do)"}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
