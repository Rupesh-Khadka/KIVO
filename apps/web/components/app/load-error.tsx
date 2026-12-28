import { Button } from "@/components/ui/button";

/** Shown in place of a page or panel whose data didn't load. */
export function LoadError({
  what,
  onRetry,
}: {
  what: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-sm"
    >
      <p className="text-muted-foreground">Couldn&apos;t load {what}.</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
