import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthService, AuthStore } from '@subscript-frontend/core';

/** Human-readable labels for each role, shown in the user menu. */
const ROLE_LABELS: Record<string, string> = {
  customer: 'Customer',
  finance: 'Finance',
  support: 'Support',
  product: 'Product',
  it_admin: 'IT Admin',
};

/**
 * Top app bar: brand, a mobile menu toggle, and the user menu with logout.
 * Reads identity from AuthStore; logout is delegated to AuthService.
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly auth = inject(AuthService);
  private readonly store = inject(AuthStore);

  /** Emitted when the mobile hamburger is clicked (shell toggles the drawer). */
  readonly toggleMenu = output<void>();

  readonly user = this.store.currentUser;

  roleLabel(role: string | null | undefined): string {
    return role ? (ROLE_LABELS[role] ?? role) : '';
  }

  /** First letter of the user's name for the avatar. */
  initial(): string {
    return this.user()?.firstName?.charAt(0)?.toUpperCase() ?? '?';
  }

  onToggle(): void {
    this.toggleMenu.emit();
  }

  logout(): void {
    this.auth.logout();
  }
}
