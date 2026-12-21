/**
 * Identity uses first-party, database-backed opaque sessions.
 * Passwords are scrypt-hashed; browser tokens are HttpOnly and stored as SHA-256 hashes.
 * Role and permission decisions must always be made on the server.
 */
export const authConfigurationStatus = "session-auth-enabled" as const;
