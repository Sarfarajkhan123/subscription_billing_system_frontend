import { BillingCycle, SubscriptionStatus } from './common.model';

/**
 * Per-meter usage entry inside the trial-status response.
 * Shape derived from SubscriptionServiceImpl.getTrialStatus().
 */
export interface TrialMeterUsage {
  meterId: number;
  meterName: string;
  unit: string;
  usageConsumed: number;
  /** From PlanMeterMapping.freeUnits — may be null. */
  freeUnits: number | null;
  /** From PlanMeterMapping.maxLimit — may be null. */
  maxLimit: number | null;
}

/**
 * GET /api/subscriptions/{id}/trial-status.
 * Backend returns a Map (not a DTO); this mirrors its keys exactly.
 */
export interface TrialStatusResponse {
  subscriptionId: number;
  /** Subscription.Status enum name (e.g. "trial"). */
  status: SubscriptionStatus;
  /** LocalDate ISO string, or null when not on trial. */
  trialEndDate: string | null;
  /** long -> number; clamped to >= 0 by the backend. */
  daysRemaining: number;
  isTrialActive: boolean;
  meterUsage: TrialMeterUsage[];
}

/**
 * Subscription DTOs — mirrored from SubscribeRequest.java / SubscriptionResponse.java.
 * Used by POST /api/subscriptions, GET /api/subscriptions/customer/{customerId},
 * PUT /api/subscriptions/{id}/upgrade, PUT /api/subscriptions/{id}/cancel.
 */

/**
 * Request body for POST /api/subscriptions. (SubscribeRequest.java)
 * customerId is derived from the JWT and serviceId from the plan — not sent.
 */
export interface SubscribeRequest {
  planId: number;
  /** Optional discount coupon; empty/omitted if none. */
  couponCode: string;
}

/** Subscription response. (SubscriptionResponse.java) */
export interface SubscriptionResponse {
  subscriptionId: number;
  customerId: number;
  serviceId: number;
  planId: number;
  serviceName: string;
  planName: string;
  /** BigDecimal -> number. */
  basePrice: number;
  /** Plan.BillingCycle enum (serialized as string). */
  billingCycle: BillingCycle;
  /** Subscription.Status enum (serialized as string). */
  status: SubscriptionStatus;
  /** LocalDate, ISO string e.g. "2026-01-01". */
  startDate: string;
  /** LocalDate; the date the trial ends. */
  trialEndDate: string;
  /** LocalDate; next renewal date. */
  renewalDate: string;
  apiKey: string;
  /** Discount applied at subscribe time (0 when no coupon). Present on subscribe. */
  discountAmount?: number;
  /** Final amount charged after discount (basePrice − discountAmount). */
  finalAmount?: number;
}

/*
 * NOTE: PUT /api/subscriptions/{id}/upgrade takes a bare `newPlanId` (no
 * UpgradeRequest DTO exists). Assumed to bind as a query param (?newPlanId=);
 * see SubscriptionService.upgrade(). Change there if the restimpl uses a body.
 */
