import { UserRole, UserStatus } from './common.model';

/**
 * Employee / User (admin) DTOs — mirrored from the backend request/response
 * packages. Used by the /api/admin/users endpoints.
 */

/** Request body to create an employee. (EmployeeRequest.java) */
export interface EmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  /** User.Role enum. */
  role: UserRole;
}

/** Employee response. (EmployeeResponse.java) */
export interface EmployeeResponse {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /** User.Role (serialized as string). */
  role: UserRole;
  /** User.Status (serialized as string). */
  status: UserStatus;
  message: string;
}

/** User response. (UserResponse.java) — shape returned by GET /api/admin/users. */
export interface UserResponse {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /** User.Role (serialized as string). */
  role: UserRole;
  /** User.Status (serialized as string). */
  status: UserStatus;
  message: string;
}

/** PUT /api/admin/users/{id}/status — request body. (UpdateUserStatusRequest.java) */
export interface UpdateUserStatusRequest {
  /** User.Status enum. */
  status: UserStatus;
}

/** PUT /api/admin/users/{id}/reset-password — request body. (ResetPasswordRequest.java) */
export interface ResetPasswordRequest {
  newPassword: string;
}
