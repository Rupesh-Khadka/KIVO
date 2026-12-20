import { auth } from "@/lib/auth/server";

/** Neon Auth (Managed Better Auth) proxy: `/api/auth/*` → Neon's auth server. */
export const { GET, POST, PUT, DELETE, PATCH } = auth.handler();
