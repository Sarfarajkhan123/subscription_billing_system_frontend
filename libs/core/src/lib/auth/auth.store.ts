import { computed, Injectable, signal } from '@angular/core';
import { LoginResponse, UserRole } from '../models';

/** The authenticated user's identity, derived from the login response. */
export interface AuthUser {
  email: string;
  firstName: string;
  role: UserRole;
}

/** Persisted session shape (token + user) stored under STORAGE_KEY. */
interface PersistedSession {
  token: string;
  user: AuthUser;
}

const STORAGE_KEY = 'subscript.auth';

/**
 * Holds authentication state as Angular signals and mirrors it to
 * localStorage so a page refresh keeps the user logged in.
 *
 * Deliberately has NO HttpClient dependency: the JWT interceptor reads the
 * token from here, while AuthService (which DOES use HttpClient) writes to it.
 * This one-way split avoids a circular DI between the interceptor and the
 * service that triggers HTTP calls.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly _token = signal<string | null>(null);
  private readonly _user = signal<AuthUser | null>(null);

  /** Current JWT, or null when logged out. */
  readonly token = this._token.asReadonly();
  /** Current user identity, or null when logged out. */
  readonly currentUser = this._user.asReadonly();
  /** Current role, or null when logged out. */
  readonly role = computed<UserRole | null>(() => this._user()?.role ?? null);
  /** True when a token is present. */
  readonly isAuthenticated = computed<boolean>(() => this._token() !== null);

  constructor() {
    this.hydrate();
  }

  /** Persist a new session from a successful login response. */
  setSession(res: LoginResponse): void {
    const user: AuthUser = {
      email: res.email,
      firstName: res.firstName,
      role: res.role,
    };
    this._token.set(res.token);
    this._user.set(user);
    this.write({ token: res.token, user });
  }

  /** Clear all session state (logout). */
  clear(): void {
    this._token.set(null);
    this._user.set(null);
    this.remove();
  }

  /** Raw token accessor for non-reactive callers (e.g. the interceptor). */
  getToken(): string | null {
    return this._token();
  }

  // --- localStorage plumbing (guarded for non-browser / disabled storage) ---

  private hydrate(): void {
    const raw = this.safeGet();
    if (!raw) {
      return;
    }
    try {
      const parsed = JSON.parse(raw) as PersistedSession;
      if (parsed?.token && parsed?.user) {
        this._token.set(parsed.token);
        this._user.set(parsed.user);
      }
    } catch {
      this.remove();
    }
  }

  private write(session: PersistedSession): void {
    try {
      localStorage?.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      /* storage unavailable — session stays in-memory only */
    }
  }

  private safeGet(): string | null {
    try {
      return localStorage?.getItem(STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  private remove(): void {
    try {
      localStorage?.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}
