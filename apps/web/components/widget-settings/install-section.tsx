import { CopyIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "./settings-section";

export function InstallSection({ snippet }: { snippet: string }) {
  return (
    <SettingsSection
      id="install"
      title="Install"
      description={
        <>
          Paste this snippet before the closing{" "}
          <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
            &lt;/body&gt;
          </code>{" "}
          tag on every page where the widget should appear.
        </>
      }
    >
      <div className="p-4 md:p-5">
        <CodeBlock code={snippet} label="index.html" />
      </div>
    </SettingsSection>
  );
}

/** Always dark: Ink in light mode, grey in dark mode. Copy is visual only for now. */
function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <figure className="bg-foreground text-background dark:bg-muted dark:text-foreground overflow-hidden rounded-xl shadow-sm ring-1 ring-white/10">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 pr-1.5 pl-4">
        <span className="flex items-center gap-2 text-xs opacity-75">
          <span
            aria-hidden
            className="mr-1 ml-1.5 size-[3px] rounded-full bg-current shadow-[-5px_0_0_currentColor,5px_0_0_currentColor]"
          />
          {label}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-1.5 px-2 text-xs hover:bg-white/10 hover:text-current dark:hover:bg-white/10"
        >
          <CopyIcon data-icon="inline-start" aria-hidden />
          Copy
        </Button>
      </figcaption>
      <pre className="overflow-x-auto py-3.5 font-mono text-[13px]/6">
        <code className="grid">
          {code.split("\n").map((line, index) => (
            <span key={index} className="flex">
              <span
                aria-hidden
                className="w-10 shrink-0 pr-4 text-right opacity-30 select-none"
              >
                {index + 1}
              </span>
              <span className="pr-4 whitespace-pre">{highlight(line)}</span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

const TOKENS = /(<\/?|\/?>)|("[^"]*")|([\w-]+)/g;

/** Colors the brackets, values and names of an HTML snippet line. */
function highlight(line: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of line.matchAll(TOKENS)) {
    nodes.push(line.slice(last, match.index));
    const [token, bracket, value] = match;
    nodes.push(
      <span
        key={match.index}
        className={
          bracket
            ? "opacity-45"
            : value
              ? "text-chart-4 dark:text-muted-foreground"
              : "text-chart-2 dark:text-foreground"
        }
      >
        {token}
      </span>,
    );
    last = match.index + token.length;
  }
  nodes.push(line.slice(last));
  return nodes;
}
