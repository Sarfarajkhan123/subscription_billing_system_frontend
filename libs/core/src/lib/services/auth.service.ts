import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { AuthStore } from '../auth/auth.store';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../models';

/**
 * The single owner of authentication HTTP + session lifecycle.
 * Components call these methods; they never touch HttpClient or localStorage
 * directly. Read reactive state from AuthStore (token/currentUser/role/isAuthenticated).
 *
 * Endpoints:
 *   POST /api/auth/login
 *   POST /api/auth/register
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);

  private readonly baseUrl = `${this.env.apiUrl}/auth`;

  /** Reactive session state (re-exported from the store for convenience). */
  readonly currentUser = this.store.currentUser;
  readonly role = this.store.role;
  readonly isAuthenticated = this.store.isAuthenticated;

  /** POST /api/auth/login — persists the session on success. */
  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.baseUrl}/login`, payload)
      .pipe(tap((res) => this.store.setSession(res)));
  }

  /**
   * POST /api/auth/register — customer self-registration only.
   * Does NOT auto-login; the user proceeds to the login page afterwards.
   */
  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/register`, payload);
  }

  /** Clear the session and return to the login page. */
  logout(): void {
    this.store.clear();
    void this.router.navigate(['/login']);
  }
}
