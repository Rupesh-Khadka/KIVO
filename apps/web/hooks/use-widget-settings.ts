import type { WidgetSettingsUpdate } from "@kivo/shared/widget";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { client, orpc } from "@/lib/orpc/client";

const SAVE_DELAY_MS = 600;
const settingsQuery = orpc.widget.getSettings.queryOptions();

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * Widget settings that save themselves. An edit shows at once (it goes into
 * the query cache) and is sent after a short pause. One save runs at a time,
 * so an older edit can never overwrite a newer one, and a failed save keeps
 * its changes for the next try.
 */
export function useWidgetSettings() {
  const queryClient = useQueryClient();
  const query = useQuery(settingsQuery);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const unsaved = useRef<WidgetSettingsUpdate>({});
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (saving.current) return;
    saving.current = true;
    while (Object.keys(unsaved.current).length > 0) {
      const change = unsaved.current;
      unsaved.current = {};
      setStatus("saving");
      try {
        await client.widget.updateSettings(change);
      } catch {
        unsaved.current = { ...change, ...unsaved.current };
        setStatus("error");
        break;
      }
      setStatus("saved");
    }
    saving.current = false;
  }, []);

  // Don't lose the last edit when leaving the page or switching tabs.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      void save();
    };
  }, [save]);

  function update(change: WidgetSettingsUpdate) {
    // A refetch that is already running would bring the old values back.
    void queryClient.cancelQueries({ queryKey: settingsQuery.queryKey });
    queryClient.setQueryData(
      settingsQuery.queryKey,
      (current) => current && { ...current, ...change },
    );
    unsaved.current = { ...unsaved.current, ...change };
    clearTimeout(timer.current);
    timer.current = setTimeout(save, SAVE_DELAY_MS);
  }

  const avatar = useMutation({
    mutationFn: async (file: File | null) => {
      if (!file) return client.widget.removeAvatar();
      const upload = await client.widget.createAvatarUpload({
        // `AvatarField` only lets the allowed types through.
        contentType: file.type as "image/png",
        size: file.size,
      });
      const response = await fetch(upload.url, {
        method: "PUT",
        headers: upload.headers,
        body: file,
      });
      if (!response.ok) throw new Error(`Upload failed (${response.status}).`);
      return client.widget.confirmAvatarUpload({ key: upload.key });
    },
    onSuccess: ({ agentAvatarUrl }) =>
      queryClient.setQueryData(
        settingsQuery.queryKey,
        (current) => current && { ...current, agentAvatarUrl },
      ),
    onError: () => toast.error("Couldn't save the avatar. Try again."),
  });

  return { query, status, update, retry: save, avatar };
}
