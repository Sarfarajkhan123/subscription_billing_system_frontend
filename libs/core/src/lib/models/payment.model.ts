import { PaymentStatus } from './common.model';

/**
 * Payment DTOs — mirrored from PaymentRequest.java / PaymentResponse.java.
 * Used by GET /api/payments/customer/{customerId} and POST /api/payments.
 */

/** Request body to record a payment. (PaymentRequest.java) */
export interface PaymentRequest {
  invoiceId: number;
  /** Free-text payment method identifier (backend field is a plain String). */
  paymentMethod: string;
  /** BigDecimal -> number. */
  amount: number;
  customerId: number;
}

/** Payment response. (PaymentResponse.java) */
export interface PaymentResponse {
  paymentId: number;
  invoiceId: number;
  invoiceNumber: string;
  transactionId: string;
  /** BigDecimal -> number (mapped from Payment.amountPaid). */
  amount: number;
  paymentMethod: string;
  /** Payment.Status enum (serialized as string). */
  status: PaymentStatus;
  /** LocalDateTime, ISO string (mapped from Payment.paymentDate). */
  paidAt: string;
}
