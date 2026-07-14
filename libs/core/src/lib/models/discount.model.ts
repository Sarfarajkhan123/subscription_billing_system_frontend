/**
 * Discount models — mirrored from the Discount entity + DiscountController.
 *
 * The /api/discounts controller binds the Discount ENTITY directly for
 * create/update (there is a CreateDiscountRequest DTO in the backend, but the
 * controller does not use it).
 */

/** Discount.DiscountType enum: { percentage, fixed_amount }. */
export type DiscountType = 'percentage' | 'fixed_amount';

/** Discount entity — GET /api/discounts, /api/discounts/{id}, /validate/{code}. */
export interface Discount {
  discountId: number;
  couponCode: string;
  discountType: DiscountType;
  /** BigDecimal -> number. Percent (e.g. 20) or fixed amount (e.g. 5.00). */
  discountValue: number;
  /** Max redemptions; null = unlimited. */
  maxUses: number | null;
  /** Redemptions so far; defaults to 0 on the backend. */
  currentUses: number;
  /** LocalDate ISO string, e.g. "2026-01-01". */
  startDate: string;
  endDate: string;
  isActive: boolean;
  /** LocalDateTime ISO string (server-managed). */
  createdAt: string;
}

/**
 * Writable subset of the Discount entity for POST/PUT /api/discounts.
 * discountId / currentUses / createdAt are server-managed.
 */
export interface DiscountWriteRequest {
  couponCode: string;
  discountType: DiscountType;
  discountValue: number;
  maxUses: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

/**
 * CreateDiscountRequest.java — the backend's separate request DTO. NOTE: the
 * DiscountController binds the Discount entity instead, so the frontend uses
 * DiscountWriteRequest above. Kept for reference.
 */
export interface CreateDiscountRequest {
  couponCode: string;
  discountType: DiscountType;
  discountValue: number;
  maxUses: number;
  /** Backend field is a String formatted "2026-01-01". */
  startDate: string;
  endDate: string;
}
