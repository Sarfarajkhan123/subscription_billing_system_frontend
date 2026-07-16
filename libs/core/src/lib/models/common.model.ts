/**
 * Shared enum / union types mirrored from the backend.
 *
 * Java -> TypeScript mapping rules (per project contract):
 *   BigDecimal      -> number
 *   LocalDate       -> string   (ISO date,     e.g. "2026-01-01")
 *   LocalDateTime   -> string   (ISO datetime, e.g. "2026-01-01T10:15:30")
 *   Integer / long  -> number
 *   Boolean         -> boolean
 *   enum            -> string union
 *
 * IMPORTANT: All backend `*.Status` / `*.Role` enums are serialized to JSON
 * via Java `Enum.name()` (confirmed by the mappers, e.g.
 * `invoice.getStatus().name()`), so they arrive as plain strings.
 */

/**
 * User roles. Values taken from the project contract's "Role values" section.
 *
 * WIRE CASING CONFIRMED lowercase: backend enum constants are lowercase
 * (e.g. `Subscription.Status.trial`, `Invoice.Status.pending`), so roles cross
 * the wire lowercase too. If this ever changes, edit these literals here ONLY —
 * the guard, sidebar menu and every role check import `UserRole` from this file.
 */
export type UserRole =
  | 'customer'
  | 'finance'
  | 'support'
  | 'product'
  | 'it_admin';

/** All roles as an array, useful for iteration / stubbing each role. */
export const USER_ROLES: readonly UserRole[] = [
  'customer',
  'finance',
  'support',
  'product',
  'it_admin',
] as const;

/**
 * The following status unions are typed as `string` until the backend enum
 * classes are provided. DO NOT invent literal values — send the Java enums
 * (Customer.Status, User.Status, Invoice.Status, Payment.Status,
 * Subscription.Status, Plan.BillingCycle) and these will be tightened to
 * exact string unions.
 */
// TODO(enum): replace `string` with the exact union once Customer.Status is provided.
export type CustomerStatus = string;
// TODO(enum): replace with exact union once User.Status is provided.
export type UserStatus = string;
// TODO(enum): replace with exact union once Invoice.Status is provided.
export type InvoiceStatus = string;
// TODO(enum): replace with exact union once Payment.Status is provided.
export type PaymentStatus = string;
// Confirmed from the Subscription.Status enum: { trial, active, cancelled, paused, expired }.
export type SubscriptionStatus =
  | 'trial'
  | 'active'
  | 'cancelled'
  | 'paused'
  | 'expired';
// SubscriptionPlan.BillingCycle { monthly, annual }
export type BillingCycle = 'monthly' | 'annual';

// SubscriptionPlan.PlanTier { basic, pro, enterprise }
export type PlanTier = 'basic' | 'pro' | 'enterprise';

// SubscriptionPlan.PricingType { fixed, usage_based }
export type PricingType = 'fixed' | 'usage_based';

// PaymentMethod.PaymentType { credit_card, debit_card, upi }
export type PaymentType = 'credit_card' | 'debit_card' | 'upi';

// SupportTicket.Category { billing, subscription, technical, general }
export type TicketCategory = 'billing' | 'subscription' | 'technical' | 'general';

// SupportTicket.Priority { low, medium, high, urgent }
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

// SupportTicket.TicketStatus { OPEN, IN_PROGRESS, RESOLVED, CLOSED }
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
