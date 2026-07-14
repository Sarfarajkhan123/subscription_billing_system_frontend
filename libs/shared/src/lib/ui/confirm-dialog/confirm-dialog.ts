import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

/** Data contract for the confirm dialog. */
export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  /** Material theme color for the confirm button. */
  confirmColor?: 'primary' | 'warn' | 'accent';
  icon?: string;
}

/**
 * Generic confirmation dialog (the shared ui-modal). Open it via the
 * `confirm()` helper; it resolves to true when confirmed, false otherwise.
 */
@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="confirm__title">
      @if (data.icon) {
        <mat-icon [class.confirm__icon--warn]="data.confirmColor === 'warn'">{{ data.icon }}</mat-icon>
      }
      {{ data.title }}
    </h2>
    <mat-dialog-content>
      <p class="confirm__message">{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">
        {{ data.cancelText ?? 'Cancel' }}
      </button>
      <button
        mat-flat-button
        [color]="data.confirmColor ?? 'primary'"
        [mat-dialog-close]="true"
        cdkFocusInitial
      >
        {{ data.confirmText ?? 'Confirm' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .confirm__title {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .confirm__icon--warn {
        color: #b71c1c;
      }
      .confirm__message {
        margin: 0;
        color: rgba(0, 0, 0, 0.7);
        max-width: 380px;
      }
    `,
  ],
})
export class ConfirmDialog {
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<ConfirmDialog, boolean>);
}

/**
 * Convenience helper: open the confirm dialog and get a Promise<boolean>.
 * Inject MatDialog in the caller and pass it in.
 */
export function openConfirm(
  dialog: MatDialog,
  data: ConfirmDialogData,
): Promise<boolean> {
  return new Promise((resolve) => {
    dialog
      .open(ConfirmDialog, { data, width: '420px', autoFocus: false })
      .afterClosed()
      .subscribe((result) => resolve(result === true));
  });
}
