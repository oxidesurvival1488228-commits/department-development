# Security baseline

## Owner authority
- THE CREATOR authority is a protected server-side identity, not a UI badge.
- Admins cannot grant themselves OWNER/THE_CREATOR or modify the protected owner account.
- Critical owner changes require fresh authentication and MFA.
- Every role/permission/security mutation must produce immutable audit evidence.
- Emergency owner recovery must be documented and tested separately.

## Application controls
- Deny by default; authorize every server route/action using the authenticated session.
- Never trust role IDs, actor IDs, prices, totals, seller IDs or permission flags from the browser.
- Validate inputs with schemas and enforce rate limits on authentication, uploads, referrals and checkout.
- Use CSRF protections appropriate to the chosen auth library; secure, HttpOnly, SameSite cookies.
- Keep private product files behind authorization; use short-lived signed URLs.
- Upload allowlists, size limits, MIME sniffing, malware scanning and safe filenames.
- Protect webhooks with signature verification, timestamp tolerance and idempotency.
- Use append-only financial ledger, integer minor units, database transactions and unique idempotency keys.
- Secrets are server-only. Never expose them in `NEXT_PUBLIC_*`.

## Operations
- MFA/passkeys for privileged accounts.
- Separate app, database and storage credentials with least privilege.
- Daily encrypted backups outside the primary account; test restoration regularly.
- Alert on owner security changes, repeated auth failures, payout changes and anomalous refunds.
- Dependency scanning, patching, logging hygiene and incident response plan.
