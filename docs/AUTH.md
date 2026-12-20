# KIVO: Owner authentication

|              |                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Status       | Planned (not built yet). Written Dec 18, 2026                                                    |
| Scope        | Owner sign-up and sign-in only. Visitor tokens (widget) are a separate system, see TECH-STACK §6 |
| Requirements | [`PRD.md`](./PRD.md) §7.1 A-1, A-1a, A-1b, §7.6 L-1                                              |
| Stack        | [`TECH-STACK.md`](./TECH-STACK.md) §6. Where this file and TECH-STACK differ, TECH-STACK wins    |

This document explains how each sign-in method works, what Neon does versus what the app does, and how everything is configured. Items marked **To verify** were not confirmed by Neon's docs and must be tested on the `development` branch.

---

## 1. The big picture

KIVO uses **Neon Auth**, which is Better Auth hosted and managed by Neon. We never run `betterAuth()` ourselves, never add a database adapter, and never send auth emails from our code.

| Who                     | Does what                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Neon Auth** (managed) | Stores users, accounts, sessions and verification codes in the `neon_auth` schema; sends auth emails; talks to Google |
| **`apps/web`**          | Renders our own auth pages, proxies auth requests to Neon, reads the session on the server, guards routes             |
| **Our database tables** | `workspaces` and `members`. A member points at a Neon user by `user_id`                                               |

```
Browser ──(authClient calls)──▶ /api/auth/[...path]  (our Next.js proxy route)
                                        │
                                        ▼
                           Neon Auth server (per branch)
                                        │
                     ┌──────────────────┼──────────────────┐
                     ▼                  ▼                  ▼
             neon_auth schema     Shared email sender    Google OAuth
             (users, sessions)    auth@mail.myneon.app
```

Because auth data lives in the branch's Postgres, **each Neon branch has its own users and its own auth URL**. A user created on `development` does not exist on `production`.

---

## 2. Building blocks in the app

| File (planned)                             | Purpose                                                                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/lib/auth/server.ts`              | `createNeonAuth({ baseUrl, cookies: { secret } })` from `@neon/auth/next/server`. Server-only                                     |
| `apps/web/app/api/auth/[...path]/route.ts` | `export const { GET, POST, PUT, DELETE, PATCH } = auth.handler()`. Forwards every auth call to Neon and adds the trusted `Origin` |
| `apps/web/lib/auth/client.ts`              | `createAuthClient()` from `@neon/auth/next`, no arguments. Talks to the same-origin proxy above                                   |
| `apps/web/proxy.ts`                        | `auth.middleware({ loginUrl: "/auth/sign-in" })`. Redirects signed-out visitors away from protected pages                         |
| `apps/web/app/auth/*`                      | Our own pages: sign-up, verify-email, sign-in, forgot-password, reset-password (shadcn/ui + React Hook Form + Zod)                |
| `@kivo/shared` `src/auth.ts`               | Zod schemas for the auth forms                                                                                                    |

**Package:** `@neon/auth` (0.9.0 or later). The old `@neondatabase/auth@0.7.0-beta` in `apps/web/package.json` is replaced. Do not install or pin `better-auth` directly, and do not use `@better-auth-ui/*`.

**The client's method set is fixed by Neon.** It includes email/password, email OTP, magic link, social sign-in, and a few plugins we don't use (organization, admin, phone number, JWT). You can't add Better Auth plugins to it.

---

## 3. Sign-in methods

### 3.1 Email and password, with email verification

**What the owner sees**

1. `/auth/sign-up`: name, email, password.
2. `/auth/verify-email`: "We sent a 6-digit code to you@example.com." Enter code, or resend.
3. Code accepted → signed in automatically → onboarding ("What's your business called?").

Later sign-ins use `/auth/sign-in` with email and password.

**How it works**

```
sign-up form ──▶ authClient.signUp.email({ name, email, password })
                       │  Neon creates the user (emailVerified = false)
                       │  and emails a code (verify-on-sign-up setting)
                       ▼
verify page ───▶ authClient.emailOtp.verifyEmail({ email, otp })
                       │  Neon marks emailVerified = true and, because
                       │  auto sign-in after verification is on, starts a session
                       ▼
                session cookie set ──▶ /onboarding
```

- Resend: `authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" })`.
- Sign-in: `authClient.signIn.email({ email, password })`.
- **Unverified users can't sign in.** With `require_email_verification` on, a correct password for an unverified email returns an error (the SDK maps `EMAIL_NOT_VERIFIED`; **to verify** the exact code). The app then sends a fresh code and shows the verify page.
- Codes expire after 5 minutes. Too many wrong tries returns `TOO_MANY_ATTEMPTS`.
- Codes, not links: verification **links** need custom SMTP. Codes work on Neon's shared sender.

**Error states the UI must cover:** invalid credentials (a specific message), email already registered, unverified email, wrong or expired code, too many attempts, email rate limit.

### 3.2 Password reset

**What the owner sees:** `/auth/forgot-password` (enter email) → `/auth/reset-password` (enter the emailed code and a new password) → signed out everywhere, sign in again.

**How it works**

```
authClient.forgetPassword.emailOtp({ email })                         → Neon emails a code
authClient.emailOtp.checkVerificationOtp({ email, otp, type: "forget-password" })  (optional pre-check)
authClient.emailOtp.resetPassword({ email, otp, password })           → password changed
```

- We use the **code** flow because Neon's docs say the link-based reset SDK methods are "not fully supported yet".
- `revoke_sessions_on_password_reset` is on, so every existing session ends after a reset.

### 3.3 Magic link

**What the owner sees:** on `/auth/sign-in`, "Email me a sign-in link" → "Check your email" → clicking the link signs them in. A new email address gets a new account this way, which then goes to onboarding.

**How it works**

```
authClient.signIn.magicLink({ email, callbackURL: "/dashboard" })
        │  Neon emails a link pointing at Neon's auth server
        ▼
owner clicks link ──▶ Neon verifies the token, creates the session,
                      redirects to callbackURL (must be a trusted origin)
```

- There is no app route for the link itself; Neon handles it and redirects back.
- Links expire after 5 minutes (`expires_in`, configurable 5–1440).
- **To verify:** Neon's docs don't say whether magic links deliver through the **shared** sender. Test it first.
- **Fallback (PRD A-1a, in this order):** if the link doesn't arrive or doesn't sign in, replace it with an emailed sign-in code:
  ```
  authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" })
  authClient.signIn.emailOtp({ email, otp })
  ```
  If that also fails, drop passwordless sign-in.

### 3.4 Google

**What the owner sees:** "Continue with Google" → Google's consent screen → back in KIVO, signed in (onboarding if new).

**How it works**

```
authClient.signIn.social({
  provider: "google",
  callbackURL: "/dashboard",
  errorCallbackURL: "/auth/sign-in?error=google",
})
        │  browser goes to Google, then to Neon's callback:
        │  {NEON_AUTH_BASE_URL}/callback/google
        ▼
Neon creates or finds the user, starts the session, redirects to callbackURL
```

- **Development** uses Neon's shared Google credentials (Neon branding on the consent screen). Nothing to set up.
- **Production** needs our own Google OAuth app, configured per Neon branch, with the redirect URI `{NEON_AUTH_BASE_URL}/callback/google`.
- **To verify:** whether Google users arrive with `emailVerified = true` (expected, so they skip the code screen), and what happens when a password account already uses the same email (link, error or duplicate).

---

## 4. Sessions and protecting pages

- After any successful sign-in, Neon's session lives in HTTP-only cookies on our domain (set through the proxy route).
- **Reading the session on the server:** `const { data: session } = await auth.getSession()`. It takes no arguments and reads the request cookies. In server components it sits inside `<Suspense>`, because `cacheComponents` is on.
- **Session cache:** the SDK keeps a signed copy of the session in a cookie (signed with `NEON_AUTH_COOKIE_SECRET`, default lifetime 300 s), so most requests don't call Neon at all.
- **`proxy.ts` is a convenience, not the security boundary.** It redirects signed-out visitors to `/auth/sign-in`. `/`, `/auth/*` and `/api/auth/*` are public. Every protected page and every oRPC procedure still checks the session on the server.
- **oRPC procedures:**
  - `authedProcedure`: a valid session with a verified email. Used only by onboarding.
  - `ownerProcedure`: the above plus the owner's membership; adds `user` and `workspaceId` to the context. The `workspaceId` never comes from the client.
- **Redirect safety:** every return path (`callbackURL`, `?redirectTo=`) must be a same-origin relative path. Reject `//host`, absolute URLs and backslash tricks.
- **Sign-out:** `authClient.signOut()` clears the session and the session cache.

### Where a user ends up

| State                         | Goes to              |
| ----------------------------- | -------------------- |
| Signed out                    | `/auth/sign-in`      |
| Signed up, email not verified | `/auth/verify-email` |
| Verified, no workspace yet    | `/onboarding`        |
| Verified, has a workspace     | `/dashboard`         |

---

## 5. Linking auth users to KIVO data

- Neon owns the `neon_auth` schema (`neon_auth.user`, `account`, `session`, `verification`). We never write to it.
- Our `members` table stores the Neon user's id in `user_id` as a **plain column, with no foreign key** into `neon_auth`. `user_id` is **unique**, so the database itself allows one workspace per owner (PRD A-2).
- The workspace and membership are created by `onboarding.createWorkspace`, in one transaction. It is idempotent: a repeat call or double submit returns the existing workspace.
- We don't use Neon's `user.created` webhook for this: it can arrive late and needs signature checks.

---

## 6. Configuration

### 6.1 Neon project

| Setting       | Value                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------- |
| Project       | `KIVO`, AWS us-east-2 (Ohio)                                                                  |
| Branches      | `production` (exists), `development` (to create from `production`; all dev work happens here) |
| Auth provider | Better Auth, managed by Neon                                                                  |

### 6.2 Neon Auth settings (per branch)

Set in the Neon Console (Settings → Auth), the Neon API, the `neon neon-auth` CLI, or the Neon MCP server. Values read from `production` on Dec 18, 2026, plus the one change planned for `development`:

| Setting                           | Value                                | Why                                          |
| --------------------------------- | ------------------------------------ | -------------------------------------------- |
| Email and password                | On, sign-up allowed                  | Method 3.1                                   |
| Require email verification        | On                                   | PRD A-1, L-1                                 |
| Verification method               | Code (OTP)                           | Links need custom SMTP                       |
| Verify email on sign-up           | **Turn on** (currently off)          | So sign-up sends the code automatically      |
| Auto sign-in after verification   | On                                   | Code accepted → signed in                    |
| Revoke sessions on password reset | On                                   | Security                                     |
| Magic link plugin                 | On, 5-minute expiry, sign-up allowed | Method 3.3                                   |
| Google                            | On, shared credentials               | Fine for development only                    |
| Email provider                    | Shared, `auth@mail.myneon.app`       | No mailer code needed for development        |
| Allow localhost                   | On                                   | Local development on `http://localhost:3000` |
| Trusted domains                   | None yet                             | Add the production origin before launch      |
| Organization plugin               | On, **not used by KIVO**             | KIVO has its own `workspaces` and `members`  |
| Webhooks                          | Off                                  | Not needed                                   |

### 6.3 Environment variables (`apps/web/.env.local`, git-ignored)

| Variable                  | Where it comes from                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `NEON_AUTH_BASE_URL`      | The branch's Auth URL (Console → Auth, or the Neon MCP server). Different per branch |
| `NEON_AUTH_COOKIE_SECRET` | Generate once: `openssl rand -base64 32` (32+ characters)                            |
| `DATABASE_URL`            | The branch's pooled connection string (for our own tables)                           |

A committed `apps/web/.env.example` lists the names only. Real values never go in tracked files.

---

## 7. Before production

- Own Google OAuth credentials on the `production` branch.
- Custom SMTP instead of the shared sender (the shared one is rate-limited and can't send verification links).
- Add the production origin to trusted domains; consider turning off localhost.
- Turn on "verify email on sign-up" on `production` too.
- Set the application name shown in emails.
- Re-check the magic-link decision with the real sender.

---

## 8. Manual checks

1. Sign up → code arrives → verified → onboarding → dashboard.
2. Sign out, sign in again with password.
3. Wrong password shows a specific message.
4. Unverified sign-in routes to the verify page with a fresh code.
5. Forgot password → code → new password → old sessions ended.
6. Magic link signs in (or the code fallback does).
7. "Continue with Google" signs in; note the same-email behavior.
8. Session survives a reload.
9. `/dashboard` while signed out redirects to sign-in.
10. Calling an owner procedure on `/rpc` or `/api` without a session is rejected.
11. Double-clicking the onboarding submit creates one workspace.

---

## 9. Sources

- Neon Auth overview: https://neon.com/docs/auth/overview
- Next.js quick start: https://neon.com/docs/auth/quick-start/nextjs-api-only
- Email verification: https://neon.com/docs/auth/guides/email-verification
- Email OTP: https://neon.com/docs/auth/guides/plugins/email-otp
- Magic link: https://neon.com/docs/auth/guides/plugins/magic-link
- Password reset: https://neon.com/docs/auth/guides/password-reset
- OAuth setup: https://neon.com/docs/auth/guides/setup-oauth
- Production checklist: https://neon.com/docs/auth/production-checklist
- Next.js server reference: https://neon.com/docs/auth/reference/nextjs-server
