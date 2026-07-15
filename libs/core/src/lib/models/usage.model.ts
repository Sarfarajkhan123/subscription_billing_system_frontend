/**
 * Usage DTOs — mirrored from UsageDataRequest.java / UsageDataResponse.java.
 * Used by GET /api/usage/subscription/{subscriptionId}.
 */

/** Request body to record usage. (UsageDataRequest.java) */
export interface UsageDataRequest {
  subscriptionId: number;
  /** Optional meter; null records subscription-level usage (no meter). */
  meterId: number | null;
  apiCalls: number;
  activeUsers: number;
  /** BigDecimal -> number. */
  storageGb: number;
}

/** Meter-based usage summary — all figures computed server-side. (UsageSummaryResponse.java) */
export interface UsageSummaryResponse {
  subscriptionId: number;
  /** False when the plan has no meter mapping. */
  hasMeter: boolean;
  meterName: string | null;
  unit: string | null;
  freeUnits: number | null;
  usageLimit: number | null;
  /** BigDecimal -> number. */
  pricePerUnit: number | null;
  currentUsage: number;
  remaining: number;
  usagePercent: number;
  /** BigDecimal -> number. */
  overage: number | null;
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
