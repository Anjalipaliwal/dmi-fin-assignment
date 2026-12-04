// Applications page. Loads the loan book, filters and sorts it, and opens one file.
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { formatDate, formatRupees, formatPercent } from '../../shared/format';
import { loadErrorMessage } from '../../shared/load-error';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { LOAN_STATUSES, LOAN_TYPES, LoanApplication, LoanStatus, LoanSummary } from './loan.model';
import { SelectedLoan } from './selected-loan/selected-loan';

@Component({
  selector: 'app-loan-list',
  imports: [SelectedLoan, EmptyState],
  templateUrl: './loan-list.html',
  styleUrl: './loan-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanList implements OnInit {
  private http = inject(HttpClient);

  // Lists and formatters the template uses directly.
  loanStatuses = LOAN_STATUSES;
  loanTypes = LOAN_TYPES;
  formatRupees = formatRupees;
  formatDate = formatDate;
  formatPercent = formatPercent;
  skeletonCards = [0, 1, 2, 3, 4, 5];

  // Every loan from the API. Filters never remove loans from this list.
  loans = signal<LoanApplication[]>([]);
  // "all", or one status / type from the dropdowns.
  statusFilter = signal('all');
  typeFilter = signal('all');
  // applied-desc, applied-asc, amount-desc, or amount-asc.
  sort = signal('applied-desc');
  // Id of the loan the user opened, or null when the drawer is closed.
  selectedLoanId = signal<string | null>(null);
  // First load shows skeletons. Refresh keeps the cards and only sets refreshing.
  loading = signal(true);
  refreshing = signal(false);
  loadError = signal<string | null>(null);

  // Strip numbers for every loan, including ones hidden by a filter.
  summary = computed(() => summarize(this.loans()));
  // Loans that match the status and type filters, in the current sort order.
  filteredLoans = computed(() => sortLoans(filterLoans(this.loans(), this.statusFilter(), this.typeFilter()), this.sort()));
  // The loan for selectedLoanId, or null when the drawer is closed.
  selectedLoan = computed(() => this.loans().find((loan) => loan.id === this.selectedLoanId()) ?? null);

  // Page start. Fetches the book once.
  ngOnInit(): void {
    this.load();
  }

  // GET /api/applications. Refresh and Retry call this again.
  load(): void {
    this.refreshing.set(true);
    this.loadError.set(null);
    this.http.get<LoanApplication[]>('/api/applications').subscribe({
      next: (body) => {
        this.loans.set(Array.isArray(body) ? body : []);
        this.loading.set(false);
        this.refreshing.set(false);
      },
      error: () => {
        this.loans.set([]);
        this.loadError.set(loadErrorMessage('Applications'));
        this.loading.set(false);
        this.refreshing.set(false);
      },
    });
  }

  // True when Status or Loan type is not "all". Sort does not count.
  hasFilters(): boolean {
    return this.statusFilter() !== 'all' || this.typeFilter() !== 'all';
  }

  // Sentence shown when the current filter matches no cards.
  emptyMessage(): string {
    const status = this.statusFilter();
    const type = this.typeFilter();
    const total = this.summary().total;
    if (type === 'all' && status === 'all') return 'No applications have been booked.';
    if (type === 'all') return `No applications are ${status}. ${total} files are on the book.`;
    if (status === 'all') return `No ${type} applications are on file.`;
    return `No ${type} applications are ${status}. Clear the filters to see the full book.`;
  }

  // Puts Status and Loan type back to "all". Leaves the sort as it is.
  clearFilters(): void {
    this.statusFilter.set('all');
    this.typeFilter.set('all');
  }

  // Opens the drawer for this loan id.
  open(loanId: string): void {
    this.selectedLoanId.set(loanId);
  }

  // Closes the drawer.
  close(): void {
    this.selectedLoanId.set(null);
  }

  // Changes one loan's status on screen. Does not call the API.
  applyStatus(loanId: string, status: LoanStatus): void {
    this.loans.update((loans) => loans.map((loan) => (loan.id === loanId ? { ...loan, status } : loan)));
  }

  // Reads the value of a select that just changed.
  selectValue(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }
}

// Totals the whole book: file count, Pending + Under Review amount, approved / all.
export function summarize(rows: LoanApplication[]): LoanSummary {
  let approved = 0;
  let pipelineAmount = 0;
  for (const row of rows) {
    if (row.status === 'Approved') approved += 1;
    if (row.status === 'Pending' || row.status === 'Under Review') pipelineAmount += row.amount;
  }
  const approvalRate = rows.length === 0 ? null : (approved / rows.length) * 100;
  return { total: rows.length, pipelineAmount, approvalRate };
}

// Keeps loans whose status and type match. "all" skips that check.
export function filterLoans(rows: LoanApplication[], status: string, type: string): LoanApplication[] {
  return rows.filter((row) => {
    const statusMatches = status === 'all' || row.status === status;
    const typeMatches = type === 'all' || row.loanType === type;
    return statusMatches && typeMatches;
  });
}

// Orders a copy by amount or applied date, then by name. Does not change the original list.
export function sortLoans(rows: LoanApplication[], sort: string): LoanApplication[] {
  const copy = [...rows];
  copy.sort((a, b) => {
    const byName = a.applicantName.localeCompare(b.applicantName);
    if (sort === 'amount-asc') return a.amount - b.amount || byName;
    if (sort === 'amount-desc') return b.amount - a.amount || byName;
    if (sort === 'applied-asc') return a.appliedDate.localeCompare(b.appliedDate) || byName;
    return b.appliedDate.localeCompare(a.appliedDate) || byName;
  });
  return copy;
}
