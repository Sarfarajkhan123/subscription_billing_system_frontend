import { UserRole, USER_ROLES } from '@subscript-frontend/core';

/** A single sidebar navigation entry. */
export interface MenuItem {
  /** Display label. */
  label: string;
  /** Material icon name. */
  icon: string;
  /** Router path (absolute, under the shell). */
  route: string;
  /** Roles allowed to see & access this item. */
  roles: readonly UserRole[];
}

/** Convenience: every role (used for "All"-access items). */
const ALL: readonly UserRole[] = USER_ROLES;

/**
 * THE single menu configuration. The sidebar renders this list filtered by the
 * logged-in user's role — there is exactly one menu and one shell for all roles.
 * Role → visibility comes straight from the project's MENU PERMISSIONS matrix.
 *
 * Keep each item's `roles` in sync with the corresponding route's `roleGuard`.
 */
export const MENU_ITEMS: readonly MenuItem[] = [
  { label: 'Dashboard',       icon: 'dashboard',      route: '/dashboard',    roles: ALL },
  { label: 'Profile',         icon: 'person',         route: '/profile',      roles: ALL },
  // NOTE: "Customers" removed — backend only exposes /api/customers/me (no list
  // endpoint), so there is no customer-list feature yet. Re-add here + wire a
  // route + roleGuard('finance','support','it_admin') once GET /api/customers exists.
  { label: 'Services',        icon: 'cloud',          route: '/services',     roles: ['product', 'it_admin'] },
  { label: 'Plans',           icon: 'view_module',    route: '/plans',        roles: ['product', 'it_admin'] },
  { label: 'Discounts',       icon: 'local_offer',    route: '/discounts',    roles: ['product', 'it_admin'] },
  { label: 'Subscriptions',   icon: 'subscriptions',  route: '/subscriptions', roles: ['customer', 'support', 'it_admin'] },
  { label: 'Usage',           icon: 'data_usage',     route: '/usage',        roles: ['customer', 'product', 'it_admin'] },
  { label: 'Usage Simulator', icon: 'bolt',           route: '/usage-simulator', roles: ['customer'] },
  { label: 'Invoices',        icon: 'receipt_long',   route: '/invoices',     roles: ['customer', 'finance', 'support', 'it_admin'] },
  { label: 'Payments',        icon: 'payments',       route: '/payments',     roles: ['customer', 'finance', 'it_admin'] },
  { label: 'Support Tickets', icon: 'support_agent',  route: '/support',      roles: ['customer', 'support', 'it_admin'] },
  { label: 'Employees',       icon: 'badge',          route: '/employees',    roles: ['it_admin'] },
  { label: 'Audit Logs',      icon: 'fact_check',     route: '/audit-logs',   roles: ['it_admin'] },
  { label: 'Reports',         icon: 'insights',       route: '/reports',      roles: ['finance', 'it_admin'] },
];

/** Return only the menu items visible to the given role (null → none). */
export function menuForRole(role: UserRole | null): MenuItem[] {
  if (!role) {
    return [];
  }
  return MENU_ITEMS.filter((item) => item.roles.includes(role));
}
