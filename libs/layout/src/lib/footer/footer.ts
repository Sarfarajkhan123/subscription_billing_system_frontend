import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Simple app footer shown at the bottom of the shell content area. */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  /** Static year label. Avoids `new Date()` in field initializers for SSR/tests. */
  readonly year = 2026;
}
