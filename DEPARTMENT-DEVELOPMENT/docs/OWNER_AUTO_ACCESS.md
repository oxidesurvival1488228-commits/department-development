# Owner auto-access — quick setup

The owner email is stored as a sensitive Vercel environment variable `DEPARTMENT_OWNER_EMAIL`, not hard-coded into the public repository. Only a Google OAuth callback with Google's verified-email claim can grant `THE_CREATOR`.

## One-time Vercel setup

In Vercel → project `department-developmentv1` → Settings → Environment Variables, add these for **Preview**:

- `GOOGLE_CLIENT_ID` — from Google Cloud OAuth client.
- `GOOGLE_CLIENT_SECRET` — from the same OAuth client; keep it secret.
- `APP_URL` — `https://department-developmentv1-git-fe-2957f5-blacks-projects-d0e86018.vercel.app`

Do not paste the client secret into GitHub or chat.

In Google Cloud Console, configure an OAuth Web application:
- Authorized JavaScript origin: `https://department-developmentv1-git-fe-2957f5-blacks-projects-d0e86018.vercel.app`
- Authorized redirect URI: `https://department-developmentv1-git-fe-2957f5-blacks-projects-d0e86018.vercel.app/api/auth/google/callback`

Save changes, then redeploy the Preview branch. If Vercel assigns a different stable branch alias, use that exact alias in both Google Cloud and `APP_URL`.

## Your first owner login

1. Open the V1 Preview.
2. Go to `/account`.
3. Press **Продолжить с Google**.
4. Select the Google account whose address is stored in the Vercel-only `DEPARTMENT_OWNER_EMAIL` variable.
5. On successful verified sign-in, the server creates/links your account, serializes the first-owner assignment, grants `THE_CREATOR`, records the audit event and opens `/owner-welcome`.
6. Press **Открыть Owner Control Center** to enter `/admin`.

If that Google identity already has a password-based account, the callback links it by exact verified email. Password-only registration for the reserved owner address is blocked. The welcome animation automatically redirects to `/admin` after a few seconds; the button opens it immediately.

## Safety
- The owner grant is not performed by client JavaScript or by a user-editable email field.
- If another user already owns `THE_CREATOR`, the callback refuses to overwrite that assignment.
- `/owner-welcome` and `/admin` enforce roles server-side.
- The old production project and its domain are not changed by this Preview setup.
