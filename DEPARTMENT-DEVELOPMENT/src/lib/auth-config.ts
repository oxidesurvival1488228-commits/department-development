/**
 * Authentication integration boundary.
 * Select and configure Better Auth/Auth.js only after OAuth applications and deployment URLs exist.
 * Do not ship mock sessions or trust client-supplied role claims.
 */
export const authConfigurationStatus="not-configured" as const;
