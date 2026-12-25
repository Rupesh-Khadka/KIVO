import { KivoMark } from "@/components/landing/kivo-mark";

/**
 * Right-hand panel of the login-04 layout. Replaces the block's placeholder
 * image with a small, honest picture of what KIVO does: answers from your
 * docs, and a handoff to a person when the agent isn't sure.
 */
export function AuthBrandPanel() {
  return (
    <div
      aria-hidden="true"
      className="bg-primary text-primary-foreground relative hidden flex-col justify-between gap-8 overflow-hidden p-8 md:flex dark:[--primary-foreground:var(--foreground)] dark:[--primary:var(--muted)]"
    >
      <div className="flex items-center gap-2 text-[15.5px] font-semibold tracking-[-0.03em]">
        <KivoMark className="size-6" />
        KIVO
      </div>

      <div className="flex flex-col gap-3 text-sm">
        <div className="bg-primary-foreground/12 max-w-[85%] self-end rounded-2xl rounded-br-md px-3.5 py-2.5">
          Do you ship to Canada?
        </div>
        <div className="text-foreground bg-card max-w-[85%] rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-sm">
          Yes. Orders to Canada arrive in 5–7 business days.
          <span className="text-muted-foreground mt-1 block text-xs">
            From your shipping policy
          </span>
        </div>
        <div className="bg-primary-foreground/12 max-w-[85%] self-end rounded-2xl rounded-br-md px-3.5 py-2.5">
          Can I change my order after it ships?
        </div>
        <div className="border-primary-foreground/25 text-primary-foreground/90 self-start rounded-full border px-3 py-1 text-xs">
          Not sure, so the chat went to you
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-lg leading-snug font-medium tracking-tight">
          Answers from your own docs. A person when it isn&apos;t sure.
        </p>
        <p className="text-primary-foreground/75 text-sm">
          Live chat and AI support for your website.
        </p>
      </div>
    </div>
  );
}
