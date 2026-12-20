"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

export function SignOutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, setPending] = useNavigationPending();

  async function signOut() {
    if (pending) return;
    setPending(true);
    try {
      await authClient.signOut();
      queryClient.clear();
      router.replace("/auth/sign-in");
      router.refresh();
    } catch {
      setPending(false);
      toast.error("We couldn't sign you out. Try again.");
    }
  }

  return (
    <Button variant="outline" onClick={signOut} disabled={pending}>
      <LogOutIcon data-icon="inline-start" />
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  );
}
