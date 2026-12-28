import { parseDomain } from "@kivo/shared/widget";
import { GlobeIcon, PlusIcon, XIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SettingsRow, SettingsSection } from "./settings-section";

const LOCAL_ADDRESS = /^(https?:\/\/)?(localhost|127\.0\.0\.1)([:/]|$)/i;

export function DomainsSection({
  domains,
  onChange,
}: {
  domains: readonly string[];
  onChange: (domains: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add(event: FormEvent) {
    event.preventDefault();
    const domain = parseDomain(draft);
    if (LOCAL_ADDRESS.test(draft.trim())) {
      setError("No need to add this one. It already works while you develop.");
    } else if (!domain) {
      setError("Enter a domain like example.com or app.example.com.");
    } else if (domains.includes(domain)) {
      setError(`${domain} is already on the list.`);
    } else {
      onChange([...domains, domain]);
      setDraft("");
      setError(null);
    }
  }

  return (
    <SettingsSection
      id="domains"
      title="Allowed domains"
      description="The widget only loads on these websites."
    >
      <SettingsRow
        label="Add a domain"
        htmlFor="allowed-domain"
        description="Add each subdomain on its own, for example both example.com and www.example.com."
      >
        <form onSubmit={add} noValidate className="flex gap-2">
          <Input
            id="allowed-domain"
            className="h-9"
            placeholder="example.com"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={error !== null}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setError(null);
            }}
          />
          <Button type="submit" size="lg" variant="outline">
            <PlusIcon data-icon="inline-start" aria-hidden />
            Add
          </Button>
        </form>
        {error ? (
          <FieldError>{error}</FieldError>
        ) : (
          <FieldDescription>
            Pasting a full address works too. Only the domain is kept.
          </FieldDescription>
        )}
      </SettingsRow>

      {domains.length === 0 ? (
        <p className="bg-muted/40 text-muted-foreground px-4 py-3 text-sm md:px-5">
          No allowed domains yet. The widget won&apos;t load on your website
          until you add one.
        </p>
      ) : (
        <ul>
          {domains.map((domain) => (
            <li
              key={domain}
              className="flex items-center gap-3 py-2 pr-2.5 pl-4 md:pl-5"
            >
              <span className="bg-muted text-muted-foreground grid size-8 shrink-0 place-items-center rounded-lg">
                <GlobeIcon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[13px]">
                {domain}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${domain}`}
                onClick={() =>
                  onChange(domains.filter((item) => item !== domain))
                }
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-muted-foreground px-4 py-3 text-[13px] md:px-5">
        localhost is always allowed while you develop locally.
      </p>
    </SettingsSection>
  );
}
