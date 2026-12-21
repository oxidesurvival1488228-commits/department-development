export type AuditEvent={actorId:string;action:string;targetType:string;targetId:string;occurredAt:Date;metadata:Record<string,unknown>};
/** actorId must be derived from the authenticated server session, never client payload. */
