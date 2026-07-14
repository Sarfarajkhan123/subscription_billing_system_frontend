/**
 * Dashboard DTOs — mirrored from FinanceDashboardResponse.java.
 * Related to GET /api/dashboard.
 */

/**
 * Finance dashboard metrics. (FinanceDashboardResponse.java)
 * Note: this class lives in the backend `request` package but is a response type.
 */
export interface FinanceDashboardResponse {
  /** Monthly Recurring Revenue. BigDecimal -> number. */
  mrr: number;
  /** Annual Recurring Revenue. BigDecimal -> number. */
  arr: number;
  /** long -> number. */
  overdueCount: number;
  pendingCount: number;
  activeSubscriptions: number;
}

/*
 * TODO(dto): GET /api/dashboard — confirm whether the response is a single
 * shared shape or role-specific. Only the finance variant is provided so far.
 * Dashboard variants for customer / product / support / it_admin are NOT yet
 * supplied and will be added verbatim when available. No fields invented.
 */
