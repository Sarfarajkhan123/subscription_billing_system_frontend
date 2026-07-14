import { TicketCategory, TicketPriority, TicketStatus, UserRole } from './common.model';

/**
 * Support ticket models — mirrored from SupportTicket.java + CreateTicketRequest.java.
 *
 * IMPORTANT: the backend controller is mapped at /api/tickets (NOT
 * /api/support-tickets as the original spec text said). Endpoints return the
 * SupportTicket ENTITY (nests customer + assignedTo, both LAZY).
 */

/** Minimal nested customer on a ticket (subset of the Customer entity). */
export interface TicketCustomer {
  customerId: number;
  companyName: string;
  contactPerson: string;
  email: string;
}

/** Minimal nested agent on a ticket (subset of the User entity). */
export interface TicketAgent {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

/** SupportTicket entity — GET /api/tickets/customer/{customerId}, /api/tickets/{id}. */
export interface SupportTicket {
  ticketId: number;
  ticketNumber: string;
  /** Nested customer entity (LAZY, serialized via open-session-in-view). */
  customer: TicketCustomer;
  subject: string;
  /** TEXT column, nullable. */
  description: string | null;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  /** Assigned agent, or null when unassigned. */
  assignedTo: TicketAgent | null;
  /** LocalDateTime, ISO string. */
  createdAt: string;
  /** LocalDateTime, ISO string; null until resolved. */
  resolvedAt: string | null;
}

/**
 * Body for POST /api/tickets?customerId={id}. The controller binds a
 * SupportTicket entity; only these fields are sent (the rest default on the
 * backend). Mirrors CreateTicketRequest.java with the category/priority
 * tightened to their enum unions.
 */
export interface CreateTicketRequest {
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
}
