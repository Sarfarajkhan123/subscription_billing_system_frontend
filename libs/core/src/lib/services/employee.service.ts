import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import {
  EmployeeRequest,
  EmployeeResponse,
  ResetPasswordRequest,
  UpdateUserStatusRequest,
  UserResponse,
} from '../models';

/**
 * Owns admin user/employee HTTP + list state.
 *
 * Endpoints:
 *   GET  /api/admin/users
 *   POST /api/admin/users
 *   PUT  /api/admin/users/{id}/status
 *   PUT  /api/admin/users/{id}/reset-password
 */
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/admin/users`;

  private readonly _users = signal<UserResponse[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly users = this._users.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/admin/users. */
  loadUsers(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<UserResponse[]>(this.baseUrl).subscribe({
      next: (list) => {
        this._users.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load users. Please try again.');
      },
    });
  }

  /** POST /api/admin/users — create an employee, then reload the list. */
  create(payload: EmployeeRequest): Observable<EmployeeResponse> {
    return this.http
      .post<EmployeeResponse>(this.baseUrl, payload)
      .pipe(tap(() => this.loadUsers()));
  }

  /** PUT /api/admin/users/{id}/status. */
  updateStatus(id: number, payload: UpdateUserStatusRequest): Observable<unknown> {
    return this.http
      .put(`${this.baseUrl}/${id}/status`, payload)
      .pipe(tap(() => this.loadUsers()));
  }

  /** PUT /api/admin/users/{id}/reset-password. */
  resetPassword(id: number, payload: ResetPasswordRequest): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/${id}/reset-password`, payload);
  }
}
