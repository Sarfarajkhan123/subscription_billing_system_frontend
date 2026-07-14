import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { CustomerRequest, CustomerResponse } from '../models';

/**
 * Owns all customer-profile HTTP + state. Components read the signals and call
 * these methods; they never touch HttpClient.
 *
 * Endpoints:
 *   GET /api/customers/me
 *   PUT /api/customers/me
 */
@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/customers`;

  private readonly _profile = signal<CustomerResponse | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  /** The current user's customer profile (null until loaded). */
  readonly profile = this._profile.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/customers/me — loads the profile into the signal. */
  loadMe(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<CustomerResponse>(`${this.baseUrl}/me`).subscribe({
      next: (profile) => {
        this._profile.set(profile);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load your profile. Please try again.');
      },
    });
  }

  /**
   * PUT /api/customers/me — updates the profile and refreshes the signal.
   * Returns the observable so the component can show saving state / toast.
   */
  updateMe(payload: CustomerRequest): Observable<CustomerResponse> {
    return this.http
      .put<CustomerResponse>(`${this.baseUrl}/me`, payload)
      .pipe(tap((updated) => this._profile.set(updated)));
  }
}
