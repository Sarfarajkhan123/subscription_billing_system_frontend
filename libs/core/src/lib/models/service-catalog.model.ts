import { BillingCycle, PlanTier, PricingType } from './common.model';

/**
 * Service catalog models. NOTE: the /services and /plans endpoints return the
 * JPA ENTITIES directly (no *Response DTO exists), so these interfaces mirror
 * SaasService.java and SubscriptionPlan.java exactly.
 *
 * Nullability follows the entity column definitions: fields with a default
 * value (isActive, trialDays, pricingType, billingCycle) are non-null after
 * persist; columns without a default and without nullable=false may be null.
 */

/**
 * Writable subset of the SaasService entity for POST/PUT /api/services.
 * The controller binds the SaasService entity directly (no ServiceRequest DTO);
 * updateService persists only these fields. serviceId/createdAt are server-managed.
 */
export interface ServiceWriteRequest {
  name: string;
  description: string | null;
  category: string | null;
  isActive: boolean;
}

/** SaasService entity — GET /api/services, /api/services/{id}. */
export interface SaasService {
  serviceId: number;
  name: string;
  /** TEXT column, nullable. */
  description: string | null;
  /** length 50, nullable. */
  category: string | null;
  /** defaults to true on persist. */
  isActive: boolean;
  /** LocalDateTime, ISO string (set on persist). */
  createdAt: string;
}

/**
 * Writable subset of the SubscriptionPlan entity for POST/PUT /api/plans.
 * The controller binds the SubscriptionPlan entity directly (no PlanRequest DTO).
 *
 * NOTE: on UPDATE the backend (SubscriptionPlanServiceImpl.updatePlan) only
 * persists planName, basePrice, usageLimit, features, isActive, billingCycle —
 * it ignores planTier, pricingType, trialDays (those are create-only). The
 * parent service is set from the serviceId path param on create.
 */
export interface PlanWriteRequest {
  planName: string;
  planTier: PlanTier;
  pricingType: PricingType;
  /** BigDecimal -> number; null for usage_based / custom. */
  basePrice: number | null;
  billingCycle: BillingCycle;
  usageLimit: number | null;
  trialDays: number;
  features: string | null;
  isActive: boolean;
}

/** SubscriptionPlan entity — GET /api/plans, /api/plans/service/{serviceId}. */
export interface SubscriptionPlan {
  planId: number;
  /**
   * Nested service (ManyToOne, JoinColumn nullable=false). Serialized as the
   * full SaasService object via open-session-in-view lazy loading.
   */
  service: SaasService;
  planName: string;
  /** PlanTier enum: basic | pro | enterprise. */
  planTier: PlanTier;
  /** PricingType enum, defaults to 'fixed'. */
  pricingType: PricingType;
  /** BigDecimal -> number; nullable (no default). */
  basePrice: number | null;
  /** BillingCycle enum, defaults to 'monthly'. */
  billingCycle: BillingCycle;
  /** nullable (no default). */
  usageLimit: number | null;
  /** defaults to 0 on persist. */
  trialDays: number;
  /** TEXT column, nullable. Free-form features text. */
  features: string | null;
  /** defaults to true on persist. */
  isActive: boolean;
  /** LocalDateTime, ISO string (set on persist). */
  createdAt: string;
}
