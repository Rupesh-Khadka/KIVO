import { useMediaQuery } from "@/hooks/use-media-query";

/** Below Tailwind's `md`. Used by the shadcn sidebar. */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 767px)");
}
