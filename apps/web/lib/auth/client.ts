"use client";

import { createAuthClient } from "@neon/auth/next";

/** Browser auth client. Calls `/api/auth` on the current origin. */
export const authClient = createAuthClient();
