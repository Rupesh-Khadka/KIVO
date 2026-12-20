import { cn } from "cn";

/** Inline form-level message. `error` is announced; `notice` is polite. */
export function FormAlert({
  tone = "error",
  children,
  className,
}: {
  tone?: "error" | "notice";
  children: React.ReactNode;
  className?: string;
}) {
  if (!children) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-3 py-2 text-sm",
        tone === "error"
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-border bg-secondary text-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}
