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

/** Body to start a Razorpay checkout. (PaymentOrderRequest.java) */
export interface PaymentOrderRequest {
  invoiceId: number;
}

/** Data returned to open Razorpay Checkout. (PaymentOrderResponse.java) */
export interface PaymentOrderResponse {
  orderId: string;
  /** Amount in the smallest currency unit (paise). */
  amount: number;
  currency: string;
  /** Public Razorpay key id (the secret never reaches the frontend). */
  keyId: string;
  invoiceNumber: string;
  paymentId: number;
}

/** Razorpay checkout callback, verified server-side. (PaymentVerifyRequest.java) */
export interface PaymentVerifyRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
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
