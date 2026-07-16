import { TicketStatus } from './common.model';

/**
 * Support ticket models — mirrored from the backend
 * SupportTicketResponse.java / SupportTicketRequest.java.
 *
 * Controller base path: /api/support/tickets.
 */

/** SupportTicketResponse — GET /api/support/tickets, /my, /{id}. */
export interface SupportTicket {
  ticketId: number;
  customerId: number;
  subject: string;
  /** TEXT column, nullable. */
  description: string | null;
  status: TicketStatus;
  /** LocalDateTime, ISO string. */
  createdAt: string;
  /** LocalDateTime, ISO string. */
  updatedAt: string;
}

/** Body for POST /api/support/tickets (customer identity comes from the JWT). */
export interface CreateTicketRequest {
  subject: string;
  description: string;
}
