/**
 * Usage DTOs — mirrored from UsageDataRequest.java / UsageDataResponse.java.
 * Used by GET /api/usage/subscription/{subscriptionId}.
 */

/** Request body to record usage. (UsageDataRequest.java) */
export interface UsageDataRequest {
  subscriptionId: number;
  meterId: number;
  apiCalls: number;
  activeUsers: number;
  /** BigDecimal -> number. */
  storageGb: number;
}

/** Usage data response. (UsageDataResponse.java) */
export interface UsageDataResponse {
  usageId: number;
  subscriptionId: number;
  meterId: number;
  apiCalls: number;
  activeUsers: number;
  /** BigDecimal -> number. */
  storageGb: number;
  /** BigDecimal -> number; charge for usage beyond plan limits. */
  overageCharge: number;
  /** LocalDateTime, ISO string. */
  recordedAt: string;
}
