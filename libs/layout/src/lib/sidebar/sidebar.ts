import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthStore } from '@subscript-frontend/core';
import { menuForRole } from '@subscript-frontend/shared';

/**
 * Sidebar navigation. Renders the SINGLE menu configuration filtered by the
 * logged-in user's role — there are no role-specific sidebars. Unauthorized
 * items are never rendered (and their routes are also roleGuard-protected).
 */
@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, MatListModule, MatIconModule, MatTooltipModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private readonly auth = inject(AuthStore);

  /** Emitted when a nav item is clicked (used to close the drawer on mobile). */
  readonly navigate = output<void>();

  /** Menu items visible to the current role, recomputed when role changes. */
  readonly items = computed(() => menuForRole(this.auth.role()));

  onNavigate(): void {
    this.navigate.emit();
  }
}
