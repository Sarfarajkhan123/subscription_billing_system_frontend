import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EmployeeService } from '@subscript-frontend/core';
import { TableAction, TableColumn, UiTable } from '@subscript-frontend/shared';
import { EmployeeCreateDialog } from '../employee-create-dialog/employee-create-dialog';
import { StatusDialog } from '../status-dialog/status-dialog';
import { ResetPasswordDialog } from '../reset-password-dialog/reset-password-dialog';

/** Flattened row for the table. */
interface EmployeeRow {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  status: string;
}

/**
 * Employees — admin console for all users. List, create (with role assignment),
 * change status, and reset password. Gated to it_admin.
 */
@Component({
  selector: 'app-employees-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, UiTable],
  templateUrl: './employees-list.html',
  styleUrl: './employees-list.scss',
})
export class EmployeesList {
  private readonly service = inject(EmployeeService);
  private readonly dialog = inject(MatDialog);

  readonly loading = this.service.loading;
  readonly error = this.service.error;

  readonly columns: TableColumn<EmployeeRow>[] = [
    { key: 'fullName', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone' },
    { key: 'role', header: 'Role', type: 'badge' },
    { key: 'status', header: 'Status', type: 'badge' },
  ];

  readonly actions: TableAction[] = [
    { id: 'status', icon: 'manage_accounts', label: 'Change status' },
    { id: 'reset', icon: 'lock_reset', label: 'Reset password' },
  ];

  readonly rows = computed<EmployeeRow[]>(() =>
    this.service.users().map((u) => ({
      userId: u.userId,
      fullName: `${u.firstName} ${u.lastName}`.trim(),
      email: u.email,
      phone: u.phone,
      role: u.role,
      status: u.status,
    })),
  );

  constructor() {
    this.service.loadUsers();
  }

  retry(): void {
    this.service.loadUsers();
  }

  add(): void {
    this.dialog.open(EmployeeCreateDialog, { width: '520px', autoFocus: false });
  }

  onAction(event: { action: string; row: EmployeeRow }): void {
    if (event.action === 'status') {
      this.dialog.open(StatusDialog, {
        width: '420px',
        autoFocus: false,
        data: { userId: event.row.userId, name: event.row.fullName, status: event.row.status },
      });
    } else if (event.action === 'reset') {
      this.dialog.open(ResetPasswordDialog, {
        width: '420px',
        autoFocus: false,
        data: { userId: event.row.userId, name: event.row.fullName },
      });
    }
  }
}
