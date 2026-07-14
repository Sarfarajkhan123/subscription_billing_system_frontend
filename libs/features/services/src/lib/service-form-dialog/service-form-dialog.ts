import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SaasService, ServiceCatalogService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface ServiceFormDialogData {
  /** Existing service to edit, or null to create. */
  service: SaasService | null;
}

/** Create or edit a SaaS service (POST/PUT /api/services). */
@Component({
  selector: 'app-service-form-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './service-form-dialog.html',
  styleUrl: './service-form-dialog.scss',
})
export class ServiceFormDialog {
  private readonly data = inject<ServiceFormDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly catalog = inject(ServiceCatalogService);
  private readonly ref = inject(MatDialogRef<ServiceFormDialog>);
  private readonly toast = inject(ToastService);

  readonly isEdit = this.data.service !== null;
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: [this.data.service?.name ?? '', [Validators.required, Validators.maxLength(100)]],
    description: [this.data.service?.description ?? ''],
    category: [this.data.service?.category ?? '', [Validators.maxLength(50)]],
    isActive: [this.data.service?.isActive ?? true],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      name: v.name,
      description: v.description || null,
      category: v.category || null,
      isActive: v.isActive,
    };

    this.saving.set(true);
    const existing = this.data.service;
    const req$ = existing
      ? this.catalog.update(existing.serviceId, payload)
      : this.catalog.create(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.isEdit ? 'Service updated.' : 'Service created.');
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not save the service. Please try again.');
      },
    });
  }
}
