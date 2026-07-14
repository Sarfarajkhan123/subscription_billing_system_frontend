import { UserRole } from './common.model';

/**
 * Authentication DTOs — mirrored 1:1 from the backend
 * `com.subscript.subscription.api.wrapper.request` / `.response` packages.
 */

/** POST /api/auth/login — request body. (LoginRequest.java) */
export interface LoginRequest {
  email: string;
  password: string;
}

/** POST /api/auth/login — response body. (LoginResponse.java) */
export interface LoginResponse {
  token: string;
  email: string;
  firstName: string;
  role: UserRole;
}

/** POST /api/auth/register — request body. (RegisterRequest.java) */
export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}

/** POST /api/auth/register — response body. (RegisterResponse.java) */
export interface RegisterResponse {
  message: string;
  userId: number;
  /** null for employee roles (self-registration always creates a customer). */
  customerId: number | null;
  email: string;
  firstName: string;
  role: UserRole;
}

/**
 * Generic auth message response. (AuthResponse.java)
 * Note: carries no token — distinct from LoginResponse.
 */
export interface AuthResponse {
  message: string;
  email: string;
  firstName: string;
  role: UserRole;
}
