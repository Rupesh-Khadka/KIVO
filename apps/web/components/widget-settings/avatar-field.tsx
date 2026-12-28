import {
  AVATAR_MAX_BYTES,
  AVATAR_MIME_TYPES,
  type AvatarMimeType,
} from "@kivo/shared/widget";
import { UploadCloudIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldError } from "@/components/ui/field";
import { WidgetAvatar } from "@/components/widget/widget-avatar";
import { cn } from "@/lib/utils";

/**
 * Agent avatar with a drop area that is also a file picker. The checks here
 * are for quick feedback; the server checks the uploaded file again.
 */
export function AvatarField({
  agentName,
  avatarUrl,
  hasImage,
  busy,
  onSelect,
  onRemove,
}: {
  agentName: string;
  avatarUrl: string;
  /** Whether the owner picked an image, rather than the generated avatar. */
  hasImage: boolean;
  /** An upload or removal is running. */
  busy: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function select(file: File | undefined) {
    setDragging(false);
    if (!file) return;
    if (!AVATAR_MIME_TYPES.includes(file.type as AvatarMimeType)) {
      setError("Use a PNG, JPEG, WebP or GIF image.");
    } else if (file.size > AVATAR_MAX_BYTES) {
      setError("Use an image up to 2 MB.");
    } else {
      setError(null);
      onSelect(file);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <WidgetAvatar
          name={agentName}
          src={avatarUrl}
          className="ring-foreground/10 size-14 ring-1"
        />
        <div
          className={cn(
            "border-foreground/20 bg-muted/30 hover:border-foreground/40 hover:bg-muted/60 has-focus-visible:border-ring has-focus-visible:ring-ring/50 relative flex min-w-48 flex-1 items-center gap-3 rounded-xl border border-dashed px-3.5 py-3 transition-colors has-focus-visible:ring-3",
            dragging && "border-primary bg-accent",
            busy && "pointer-events-none opacity-60",
          )}
        >
          <span className="bg-background text-muted-foreground ring-foreground/10 grid size-10 shrink-0 place-items-center rounded-lg shadow-sm ring-1">
            <UploadCloudIcon className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">
              {busy
                ? "Saving…"
                : hasImage
                  ? "Replace the image"
                  : "Drop an image or browse"}
            </span>
            <span className="text-muted-foreground text-[13px]">
              PNG, JPEG, WebP or GIF, up to 2 MB.
            </span>
          </span>
          {/* Covers the whole area, so it takes both clicks and drops. */}
          <input
            type="file"
            disabled={busy}
            aria-label="Agent avatar image"
            accept={AVATAR_MIME_TYPES.join(",")}
            className="absolute inset-0 cursor-pointer opacity-0"
            onDragEnter={() => setDragging(true)}
            onDragLeave={() => setDragging(false)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              select(event.dataTransfer.files[0]);
            }}
            onChange={(event) => {
              select(event.target.files?.[0]);
              // Lets the same file be picked again after removing it.
              event.target.value = "";
            }}
          />
        </div>
        {hasImage && (
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => {
              setError(null);
              onRemove();
            }}
          >
            Remove
          </Button>
        )}
      </div>
      {error ? (
        <FieldError>{error}</FieldError>
      ) : hasImage ? null : (
        <FieldDescription>
          Until you add one, the agent gets an avatar generated from its name.
        </FieldDescription>
      )}
    </>
  );
}
