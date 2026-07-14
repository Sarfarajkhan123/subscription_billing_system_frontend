import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { AuditLog, AuditLogService } from '@subscript-frontend/core';
import { TableColumn, UiTable } from '@subscript-frontend/shared';

/** Flattened row for the table (nested user + nullable fields resolved). */
interface AuditRow {
  logId: number;
  createdAt: string;
  user: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  ipAddress: string;
}

/**
 * Audit Logs — full activity log with client-side search + action filter.
 * Gated to it_admin. The backend returns all logs newest-first with no
 * server-side filtering.
 */
@Component({
  selector: 'app-audit-logs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    UiTable,
  ],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.scss',
})
export class AuditLogs {
  private readonly service = inject(AuditLogService);

  readonly loading = this.service.loading;
  readonly error = this.service.error;

  readonly search = signal('');
  readonly actionFilter = signal('');

  readonly columns: TableColumn<AuditRow>[] = [
    { key: 'createdAt', header: 'When', type: 'date', dateFormat: 'short', width: '160px' },
    { key: 'user', header: 'User' },
    { key: 'action', header: 'Action' },
    { key: 'entityType', header: 'Entity' },
    { key: 'entityId', header: 'Entity ID', align: 'right' },
    { key: 'description', header: 'Description' },
    { key: 'ipAddress', header: 'IP' },
  ];

  readonly rows = computed<AuditRow[]>(() =>
    this.service.logs().map((l: AuditLog) => ({
      logId: l.logId,
      createdAt: l.createdAt,
      user: `${l.user.firstName} ${l.user.lastName}`.trim() || l.user.email,
      action: l.action,
      entityType: l.entityType ?? '—',
      entityId: l.entityId != null ? String(l.entityId) : '—',
      description: l.description ?? '',
      ipAddress: l.ipAddress ?? '—',
    })),
  );

  /** Distinct action values for the filter dropdown. */
  readonly actions = computed(() =>
    Array.from(new Set(this.rows().map((r) => r.action))).sort(),
  );

  readonly filtered = computed<AuditRow[]>(() => {
    const term = this.search().trim().toLowerCase();
    const action = this.actionFilter();
    return this.rows().filter((r) => {
      if (action && r.action !== action) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        r.user.toLowerCase().includes(term) ||
        r.action.toLowerCase().includes(term) ||
        r.entityType.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term)
      );
    });
  });

  constructor() {
    this.service.loadAll();
  }

  retry(): void {
    this.service.loadAll();
  }

  clearFilters(): void {
    this.search.set('');
    this.actionFilter.set('');
  }
}
