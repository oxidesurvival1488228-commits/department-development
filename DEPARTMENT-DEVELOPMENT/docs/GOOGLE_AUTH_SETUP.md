# Google sign-in and owner identity

Google OAuth is required for the designated owner identity. Email/password signup cannot claim the owner email.

## Owner auto-promotion
- The server compares Google's verified email to the sensitive `DEPARTMENT_OWNER_EMAIL` value stored in Vercel Preview.
- The callback requires Google's `email_verified: true` response.
- The first verified Google login creates or links the account and assigns `THE_CREATOR` inside a serialized database transaction.
- If another account already holds `THE_CREATOR`, the callback refuses to replace it.
- The assignment is written to the immutable-style audit history.
- Successful first owner login redirects to `/owner-welcome`, then the owner can open `/admin`.

The owner address is not committed to the public repository. The security boundary is Google's verified identity plus the server-side role check. Never promote based only on a user-typed email field.

## Required Vercel environment variables
Set Preview and Production separately, then redeploy:
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `APP_URL` — the exact public origin, no trailing slash.
- `DATABASE_URL` and `DATABASE_URL_UNPOOLED` — the target environment's PostgreSQL URLs.

Google Cloud authorized redirect URI must exactly equal:
`https://YOUR_PUBLIC_DOMAIN/api/auth/google/callback`

For the current Preview use its deployment hostname, not the old production domain. Add the matching origin to Authorized JavaScript origins.

## First login
1. Open `/account`.
2. Choose **Продолжить с Google**.
3. Select the Google account whose address matches the sensitive Vercel `DEPARTMENT_OWNER_EMAIL` variable.
4. Google returns a verified identity; the server grants THE_CREATOR and redirects to the welcome sequence.
5. The welcome animation then automatically opens `/admin`; the button can open it immediately.

If this Google account already has a normal email/password account, Google sign-in links by the exact verified email and keeps that account's existing profile.

## Design dependencies
The UI uses Paper Shaders, ShaderGradient, and React Three Fiber. React Three Fiber v9 is paired with React 19 as required by the upstream ShaderGradient compatibility notes. The hero scene lazy-loads to keep initial text and navigation available before WebGL starts.
