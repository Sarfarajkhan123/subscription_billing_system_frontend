import { PaymentType } from './common.model';

/**
 * Payment method models — mirrored from PaymentMethod.java.
 *
 * Like the plan/service endpoints, /payment-methods returns the JPA ENTITY.
 * The entity also nests the full Customer (LAZY ManyToOne); the UI doesn't need
 * it, so it is intentionally not modeled here (extra JSON props are ignored).
 */

/** PaymentMethod entity — GET /api/payment-methods/customer/{customerId}. */
export interface PaymentMethod {
  methodId: number;
  /** PaymentType enum: credit_card | debit_card | upi. */
  paymentType: PaymentType;
  /** Last 4 card digits (null for UPI). */
  cardLastFour: string | null;
  /** Card brand, e.g. "Visa" (null for UPI). */
  cardBrand: string | null;
  /** UPI id (null for cards). */
  upiId: string | null;
  /** Whether this is the customer's default method. */
  isDefault: boolean;
  /** LocalDateTime, ISO string (set on persist). */
  createdAt: string;
}

/*
 * TODO(dto): Request body for POST/PUT /api/payment-methods is NOT defined —
 * the backend request DTO has not been provided. Do not invent it. Add a
 * `PaymentMethodRequest` interface here (matching the real DTO) and re-enable
 * PaymentMethodService.create/update + the add/edit UI once it exists. Until
 * then only read (list) and delete (no body) are wired.
 */
