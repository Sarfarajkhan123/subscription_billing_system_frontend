import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { StatusBadge } from '../status-badge/status-badge';

/** How a column's cell value should be rendered. */
export type ColumnType = 'text' | 'currency' | 'date' | 'number' | 'badge';

/** Column definition for the generic table. */
export interface TableColumn<T = Record<string, unknown>> {
  /** Property key on the row object. */
  key: keyof T & string;
  /** Header label. */
  header: string;
  /** Cell rendering type (default 'text'). */
  type?: ColumnType;
  /** Text alignment. */
  align?: 'left' | 'right' | 'center';
  /** Optional fixed width, e.g. '120px'. */
  width?: string;
  /** For type 'date', a date pipe format (default 'mediumDate'). */
  dateFormat?: string;
}

/** A row-level action button rendered in a trailing column. */
export interface TableAction {
  /** Unique action id emitted on click. */
  id: string;
  /** Material icon name. */
  icon: string;
  /** Tooltip / aria label. */
  label: string;
  /** Optional Material color. */
  color?: 'primary' | 'warn' | 'accent';
}

/**
 * Generic, config-driven data table (the shared ui-table). Columns and cell
 * rendering are driven entirely by inputs — never hardcode table markup in a
 * feature. Supports row click and per-row action buttons.
 */
@Component({
  selector: 'app-ui-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    StatusBadge,
  ],
  templateUrl: './ui-table.html',
  styleUrl: './ui-table.scss',
})
export class UiTable<T> {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly rows = input.required<readonly T[]>();
  /** When true, rows are clickable and emit rowClick. */
  readonly clickable = input(false);
  /** Optional per-row action buttons. */
  readonly actions = input<TableAction[]>([]);
  /** Message when there are no rows. */
  readonly emptyMessage = input('No records to display.');

  readonly rowClick = output<T>();
  /** Emitted when a row action button is clicked. */
  readonly action = output<{ action: string; row: T }>();

  /** Column keys for matHeaderRowDef / matRowDef, incl. the actions column. */
  readonly displayed = computed<string[]>(() => {
    const keys = this.columns().map((c) => c.key);
    return this.actions().length > 0 ? [...keys, '__actions'] : keys;
  });

  // Typed cell accessors (cast once here so the template + pipes stay clean).
  private raw(row: T, col: TableColumn<T>): unknown {
    return (row as Record<string, unknown>)[col.key];
  }
  text(row: T, col: TableColumn<T>): unknown {
    return this.raw(row, col);
  }
  num(row: T, col: TableColumn<T>): number | null {
    return this.raw(row, col) as number | null;
  }
  dateVal(row: T, col: TableColumn<T>): string | null {
    return this.raw(row, col) as string | null;
  }
  str(row: T, col: TableColumn<T>): string {
    const v = this.raw(row, col);
    return v == null ? '' : String(v);
  }

  onRow(row: T): void {
    if (this.clickable()) {
      this.rowClick.emit(row);
    }
  }

  onAction(event: Event, actionId: string, row: T): void {
    event.stopPropagation();
    this.action.emit({ action: actionId, row });
  }
}
