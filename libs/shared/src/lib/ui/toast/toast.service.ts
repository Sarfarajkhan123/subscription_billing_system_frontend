import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

/**
 * Thin wrapper over MatSnackBar for consistent, app-wide toasts.
 * Components/services call `toast.success(...)` etc. instead of using
 * MatSnackBar directly, so styling and defaults live in one place.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);

  private readonly base: MatSnackBarConfig = {
    duration: 4000,
    horizontalPosition: 'right',
    verticalPosition: 'top',
  };

  success(message: string): void {
    this.open(message, 'toast--success');
  }

  error(message: string): void {
    this.open(message, 'toast--error', 6000);
  }

  info(message: string): void {
    this.open(message, 'toast--info');
  }

  private open(message: string, panelClass: string, duration?: number): void {
    this.snackBar.open(message, 'Dismiss', {
      ...this.base,
      duration: duration ?? this.base.duration,
      panelClass: [panelClass],
    });
  }
}
