import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { SaasService, ServiceWriteRequest } from '../models';

/**
 * Owns the SaaS service catalog HTTP + list state.
 *
 * Endpoints:
 *   GET    /api/services
 *   GET    /api/services/{id}
 *   POST   /api/services            (body: SaasService entity)
 *   PUT    /api/services/{id}       (body: SaasService entity)
 *   DELETE /api/services/{id}
 */
@Injectable({ providedIn: 'root' })
export class ServiceCatalogService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/services`;

  private readonly _services = signal<SaasService[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly services = this._services.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/services — loads the full catalog into the signal. */
  loadServices(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<SaasService[]>(this.baseUrl).subscribe({
      next: (list) => {
        this._services.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load services. Please try again.');
      },
    });
  }

  /** GET /api/services/{id} — single service (not cached in the signal). */
  getService(id: number): Observable<SaasService> {
    return this.http.get<SaasService>(`${this.baseUrl}/${id}`);
  }

  /** POST /api/services — create; prepends the result to the list signal. */
  create(payload: ServiceWriteRequest): Observable<SaasService> {
    return this.http
      .post<SaasService>(this.baseUrl, payload)
      .pipe(tap((created) => this._services.update((l) => [created, ...l])));
  }

  /** PUT /api/services/{id} — update; replaces the item in the list signal. */
  update(id: number, payload: ServiceWriteRequest): Observable<SaasService> {
    return this.http
      .put<SaasService>(`${this.baseUrl}/${id}`, payload)
      .pipe(
        tap((updated) =>
          this._services.update((l) =>
            l.map((s) => (s.serviceId === id ? updated : s)),
          ),
        ),
      );
  }

  /** DELETE /api/services/{id} — remove from the list signal. */
  remove(id: number): Observable<unknown> {
    return this.http
      .delete(`${this.baseUrl}/${id}`, { responseType: 'text' })
      .pipe(
        tap(() =>
          this._services.update((l) => l.filter((s) => s.serviceId !== id)),
        ),
      );
  }
}
