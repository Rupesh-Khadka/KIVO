import type { ReactNode } from "react";

/** A titled group of settings rows. Rows are divided, so the group reads as one surface. */
export function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-6 flex-col gap-3"
    >
      <header className="flex flex-col gap-0.5 px-0.5">
        <h2
          id={`${id}-title`}
          className="text-base font-semibold tracking-[-0.01em]"
        >
          {title}
        </h2>
        <p className="text-muted-foreground text-sm">{description}</p>
      </header>
      <div className="bg-card text-card-foreground ring-foreground/10 @container divide-y overflow-hidden rounded-xl ring-1">
        {children}
      </div>
    </section>
  );
}

/** One setting: what it is on the left, the control on the right. Stacks on narrow screens. */
export function SettingsRow({
  label,
  htmlFor,
  description,
  children,
}: {
  label: string;
  htmlFor?: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-3 p-4 @2xl:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] @2xl:gap-8 @2xl:p-5">
      <div className="flex flex-col gap-1">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-sm leading-snug font-medium">
            {label}
          </label>
        ) : (
          <p className="text-sm leading-snug font-medium">{label}</p>
        )}
        <p className="text-muted-foreground text-[13px]/snug">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-2">{children}</div>
    </div>
  );
}
