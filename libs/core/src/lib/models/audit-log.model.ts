import { UserRole } from './common.model';

/**
 * Audit log models — mirrored from AuditLog.java.
 *
 * GET /api/audit-logs returns the JPA ENTITY (no DTO), with the nested User
 * entity serialized. Only the user fields the UI displays are modeled here.
 */

/** Nested user on an audit log (subset of the User entity). */
export interface AuditLogUser {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  /** User.Role (serialized as string). */
  role: UserRole;
}

/** AuditLog entity — GET /api/audit-logs, /audit-logs/{id}, /audit-logs/user/{userId}. */
export interface AuditLog {
  logId: number;
  /** Nested User entity (LAZY, serialized via open-session-in-view). */
  user: AuditLogUser;
  action: string;
  /** e.g. "SUBSCRIPTION", "INVOICE" — nullable. */
  entityType: string | null;
  entityId: number | null;
  description: string | null;
  ipAddress: string | null;
  /** LocalDateTime, ISO string. */
  createdAt: string;
}
