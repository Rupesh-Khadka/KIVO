import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";

/**
 * The persistent shell of the auth screens, built on shadcn's `login-04`
 * block: a card with the form column on the left and the KIVO brand panel on
 * the right (hidden on phones). Render it from a layout so it stays mounted
 * while only the form column (`AuthCard`) changes.
 */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="grid p-0 md:grid-cols-2">
        {children}
        <AuthBrandPanel />
      </CardContent>
    </Card>
  );
}
