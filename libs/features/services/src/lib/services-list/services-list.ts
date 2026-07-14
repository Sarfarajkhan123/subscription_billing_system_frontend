import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SaasService, ServiceCatalogService } from '@subscript-frontend/core';
import { openConfirm, ToastService } from '@subscript-frontend/shared';
import { ServiceFormDialog } from '../service-form-dialog/service-form-dialog';

/**
 * Services catalog — lists all SaaS services with create / edit / delete
 * (Product Team management). Gated to product / it_admin. Each card links to
 * the service detail (which shows the service's plans).
 */
@Component({
  selector: 'app-services-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './services-list.html',
  styleUrl: './services-list.scss',
})
export class ServicesList {
  private readonly catalog = inject(ServiceCatalogService);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);

  readonly services = this.catalog.services;
  readonly loading = this.catalog.loading;
  readonly error = this.catalog.error;
  readonly busyId = signal<number | null>(null);

  constructor() {
    this.catalog.loadServices();
  }

  retry(): void {
    this.catalog.loadServices();
  }

  add(): void {
    this.dialog.open(ServiceFormDialog, {
      width: '480px',
      autoFocus: false,
      data: { service: null },
    });
  }

  edit(service: SaasService): void {
    this.dialog.open(ServiceFormDialog, {
      width: '480px',
      autoFocus: false,
      data: { service },
    });
  }

  async remove(service: SaasService): Promise<void> {
    const confirmed = await openConfirm(this.dialog, {
      title: 'Delete service?',
      message: `Delete "${service.name}"? Its plans may be affected. This cannot be undone.`,
      confirmText: 'Delete',
      confirmColor: 'warn',
      icon: 'delete',
    });
    if (!confirmed) {
      return;
    }
    this.busyId.set(service.serviceId);
    this.catalog.remove(service.serviceId).subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.success('Service deleted.');
      },
      error: () => {
        this.busyId.set(null);
        this.toast.error('Could not delete the service. Please try again.');
      },
    });
  }
}
