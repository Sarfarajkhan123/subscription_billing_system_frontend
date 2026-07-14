import { UserRole } from '@subscript-frontend/core';
import { menuForRole } from './menu.config';

/**
 * Verifies the single menu config filters exactly to the project's
 * MENU PERMISSIONS matrix for each of the 5 roles.
 */
describe('menuForRole', () => {
  const labels = (role: UserRole) => menuForRole(role).map((i) => i.label);

  it('customer sees only their allowed modules', () => {
    expect(labels('customer')).toEqual([
      'Dashboard',
      'Profile',
      'Subscriptions',
      'Usage',
      'Invoices',
      'Payments',
      'Support Tickets',
    ]);
  });

  it('finance sees only their allowed modules', () => {
    expect(labels('finance')).toEqual([
      'Dashboard',
      'Profile',
      'Invoices',
      'Payments',
      'Reports',
    ]);
  });

  it('product sees only their allowed modules', () => {
    expect(labels('product')).toEqual([
      'Dashboard',
      'Profile',
      'Services',
      'Plans',
      'Discounts',
      'Usage',
    ]);
  });

  it('support sees only their allowed modules', () => {
    expect(labels('support')).toEqual([
      'Dashboard',
      'Profile',
      'Subscriptions',
      'Invoices',
      'Support Tickets',
    ]);
  });

  it('it_admin sees every module', () => {
    expect(labels('it_admin')).toEqual([
      'Dashboard',
      'Profile',
      'Services',
      'Plans',
      'Discounts',
      'Subscriptions',
      'Usage',
      'Invoices',
      'Payments',
      'Support Tickets',
      'Employees',
      'Audit Logs',
      'Reports',
    ]);
  });

  it('returns nothing when there is no role', () => {
    expect(menuForRole(null)).toEqual([]);
  });
});
