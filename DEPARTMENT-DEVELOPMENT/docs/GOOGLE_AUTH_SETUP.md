# Google sign-in setup

Google OAuth is optional. Email/password registration remains available when Google credentials are not configured.

## Google Cloud Console

1. Create or select a Google Cloud project.
2. Configure the OAuth consent screen and publish/test it for the intended users.
3. Create an OAuth 2.0 Client ID of type **Web application**.
4. Add the production origin to Authorized JavaScript origins.
5. Add this exact Authorized redirect URI:

`https://YOUR_PUBLIC_DOMAIN/api/auth/google/callback`

For a Vercel preview, add the exact preview deployment origin plus the same callback path if testing OAuth there.

## Vercel environment variables

Set these for the environment being tested:

- `GOOGLE_CLIENT_ID` — OAuth web client ID.
- `GOOGLE_CLIENT_SECRET` — OAuth web client secret.
- `APP_URL` — canonical public origin, with no trailing slash (for example `https://department-developmentv1.vercel.app`).

Redeploy after changing environment variables.

## Security notes

- The callback validates a one-time, HTTP-only OAuth state cookie.
- The application requests only OpenID, email, and basic profile scopes.
- Only Google-verified email addresses are accepted.
- A Google identity with an existing account email signs into that account; do not use shared or unverified email addresses.
- Keep the client secret only in Vercel environment variables. Never commit it or paste it into chat.
