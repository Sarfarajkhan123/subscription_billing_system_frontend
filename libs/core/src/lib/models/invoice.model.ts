import { InvoiceStatus } from './common.model';

/**
 * Invoice DTOs — mirrored from InvoiceGenerateRequest.java / InvoiceResponse.java.
 * Used by GET /api/invoices/customer/{customerId} and GET /api/invoices/{id}.
 */

/** Request body to generate an invoice. (InvoiceGenerateRequest.java) */
export interface InvoiceGenerateRequest {
  subscriptionId: number;
}

/** Invoice response. (InvoiceResponse.java) */
export interface InvoiceResponse {
  invoiceId: number;
  invoiceNumber: string;
  customerId: number;
  subscriptionId: number;
  /** BigDecimal -> number. */
  baseAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  /** Invoice.Status enum (serialized as string). */
  status: InvoiceStatus;
  /** LocalDate, ISO string e.g. "2026-01-01". */
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  /** LocalDateTime, ISO string. */
  issuedAt: string;
}
