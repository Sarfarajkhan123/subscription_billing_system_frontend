import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { map } from 'rxjs';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

/**
 * The single dashboard shell used by every role: header on top, a responsive
 * sidenav (persistent on desktop, overlay on mobile), the routed page in the
 * content area, and the footer. There is exactly one shell — role differences
 * are expressed purely through the sidebar's filtered menu.
 */
@Component({
  selector: 'app-dashboard-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, MatSidenavModule, Header, Sidebar, Footer],
  templateUrl: './dashboard-shell.html',
  styleUrl: './dashboard-shell.scss',
})
export class DashboardShell {
  private readonly breakpoints = inject(BreakpointObserver);

  private readonly sidenav = viewChild.required(MatSidenav);

  /** True on tablet/handset widths — drives overlay mode + closed-by-default. */
  readonly isHandset = toSignal(
    this.breakpoints
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .pipe(map((result) => result.matches)),
    { initialValue: false },
  );

  readonly sidenavMode = computed<'over' | 'side'>(() =>
    this.isHandset() ? 'over' : 'side',
  );
  readonly sidenavOpened = computed<boolean>(() => !this.isHandset());

  toggle(): void {
    void this.sidenav().toggle();
  }

  /** On mobile, close the drawer after navigating. */
  onNavigated(): void {
    if (this.isHandset()) {
      void this.sidenav().close();
    }
  }
}
