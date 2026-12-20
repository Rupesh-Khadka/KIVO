import { z } from "zod";

export const WORKSPACE_NAME_MAX_LENGTH = 80;

export const workspaceNameSchema = z
  .string()
  .trim()
  .min(1, "Enter your business name.")
  .max(
    WORKSPACE_NAME_MAX_LENGTH,
    `Use at most ${WORKSPACE_NAME_MAX_LENGTH} characters.`,
  )
  // Control characters (incl. NUL, which Postgres rejects in text columns).
  // eslint-disable-next-line no-control-regex
  .refine((name) => !/[\u0000-\u001f\u007f]/.test(name), {
    message: "Use letters, numbers and punctuation only.",
  });

export const workspaceNameInputSchema = z.object({ name: workspaceNameSchema });
export type WorkspaceNameInput = z.infer<typeof workspaceNameInputSchema>;
