import { CustomerStatus } from './common.model';

/**
 * Customer DTOs — mirrored from CustomerRequest.java / CustomerResponse.java.
 * Used by GET /api/customers/me and PUT /api/customers/me.
 */

/** Request body for creating/updating a customer. (CustomerRequest.java) */
export interface CustomerRequest {
  userId: number;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  /** Customer.Status enum (serialized as string). */
  status: CustomerStatus;
}

/** Customer response. (CustomerResponse.java) */
export interface CustomerResponse {
  customerId: number;
  userId: number;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  /** Customer.Status enum (serialized as string). */
  status: CustomerStatus;
  /** LocalDateTime, ISO string e.g. "2026-01-01T10:15:30". */
  createdAt: string;
}
