"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useNavigationPending } from "@/hooks/use-navigation-pending";
import { authClient } from "@/lib/auth/client";

/** Ends the session, drops cached data and returns to sign-in. */
export function useSignOut() {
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

  return { signOut, pending };
}
