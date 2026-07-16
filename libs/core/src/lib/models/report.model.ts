/**
 * Reports models — mirrors the backend GET /api/reports/summary response
 * (DashboardResponse.java, reused by ReportsController). All monetary fields are
 * BigDecimal on the backend, serialized as numbers.
 */
export interface ReportSummary {
  /** Monthly recurring revenue. */
  mrr: number;
  /** Annual recurring revenue (mrr × 12). */
  arr: number;
  /** Subscriptions with status = active. */
  activeSubscriptions: number;
  /** All customer records. */
  totalCustomers: number;
  /** Sum of paid invoices' total amount. */
  revenue: number;
  /** Invoices with status = paid. */
  paidInvoices: number;
  /** Invoices with status = pending. */
  pendingInvoices: number;
  /** Sum of successful payments. */
  payments: number;
}
