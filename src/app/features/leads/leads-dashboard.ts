// Leads dashboard. Loads the leads, filters one stage, and pages the table.
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { HeaderSearch } from '../../shared/header-search';
import { loadErrorMessage } from '../../shared/load-error';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { formatDate } from '../../shared/format';
import { zeroStageCounts, LEAD_STATUSES, Lead, LeadStatus, STAGE_CARDS, StageId } from './lead.model';
import { filterLeads, leadsToCsv, PAGE_SIZE, paginate } from './lead-table';

@Component({
  selector: 'app-leads-dashboard',
  imports: [EmptyState],
  templateUrl: './leads-dashboard.html',
  styleUrl: './leads-dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadsDashboard implements OnInit {
  private http = inject(HttpClient);
  private search = inject(HeaderSearch);

  stageCards = STAGE_CARDS;
  leadStatuses = LEAD_STATUSES;
  formatDate = formatDate;
  skeletonCards = [0, 1, 2, 3];

  leads = signal<Lead[]>([]);
  selectedStage = signal<StageId>('lead-submitted');
  selectedStatuses = signal<LeadStatus[]>([]);
  fromDate = signal('');
  toDate = signal('');
  page = signal(0);
  searchText = signal('');
  loading = signal(true);
  loadError = signal<string | null>(null);
  openMenu = signal<'filter' | 'date' | null>(null);

  // How many leads are in each stage on the coloured cards.
  stageCounts = computed(() => {
    const counts = zeroStageCounts();
    for (const lead of this.leads()) counts[lead.stage] += 1;
    return counts;
  });
  // Leads on the selected stage that also match search, statuses, and dates, newest first.
  matchingLeads = computed(() =>
    filterLeads(this.leads(), {
      stage: this.selectedStage(),
      text: this.searchText(),
      statuses: this.selectedStatuses(),
      from: this.fromDate(),
      to: this.toDate(),
    }),
  );
  // How many pages the filtered list needs, at 9 rows a page.
  pageCount = computed(() => Math.max(1, Math.ceil(this.matchingLeads().length / PAGE_SIZE)));
  // The page to show, kept inside the real range.
  currentPage = computed(() => Math.min(this.page(), Math.max(0, this.pageCount() - 1)));
  // The 9 leads for the current page.
  leadsOnPage = computed(() => paginate(this.matchingLeads(), this.currentPage(), PAGE_SIZE));
  // Page numbers for the buttons under the table.
  pageNumbers = computed(() => Array.from({ length: this.pageCount() }, (_, index) => index));
  // First row number in the footer, counting from 1.
  firstRow = computed(() => (this.matchingLeads().length === 0 ? 0 : this.currentPage() * PAGE_SIZE + 1));
  // Last row number in the footer.
  lastRow = computed(() => Math.min(this.matchingLeads().length, (this.currentPage() + 1) * PAGE_SIZE));

  // Waits 250ms after typing. switchMap keeps the latest text and drops an older one.
  constructor() {
    toObservable(this.search.searchText)
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((text) => of(text)),
        takeUntilDestroyed(),
      )
      .subscribe((text) => {
        if (this.searchText() === text) return;
        this.searchText.set(text);
        this.page.set(0);
      });
  }

  // Page start. Fetches the leads once.
  ngOnInit(): void {
    this.load();
  }

  // GET /api/leads. Retry calls this again.
  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.http.get<Lead[]>('/api/leads').subscribe({
      next: (body) => {
        this.leads.set(Array.isArray(body) ? body : []);
        this.loading.set(false);
      },
      error: () => {
        this.leads.set([]);
        this.loadError.set(loadErrorMessage('Leads'));
        this.loading.set(false);
      },
    });
  }

  // Switches the coloured stage card and returns to page 1.
  selectStage(stage: StageId): void {
    if (this.selectedStage() === stage) return;
    this.selectedStage.set(stage);
    this.page.set(0);
  }

  // Adds or removes one status checkbox and returns to page 1.
  toggleStatus(status: LeadStatus): void {
    const current = this.selectedStatuses();
    const next = current.includes(status) ? current.filter((item) => item !== status) : [...current, status];
    this.selectedStatuses.set(next);
    this.page.set(0);
  }

  // Sets the start of the created-date range.
  setFrom(value: string): void {
    this.fromDate.set(value);
    this.page.set(0);
  }

  // Sets the end of the created-date range.
  setTo(value: string): void {
    this.toDate.set(value);
    this.page.set(0);
  }

  // Clears status checkboxes and dates. Leaves the header search and the stage as they are.
  clearFilters(): void {
    this.selectedStatuses.set([]);
    this.fromDate.set('');
    this.toDate.set('');
    this.page.set(0);
  }

  // Opens the status menu or the date menu, and closes it if it was already open.
  toggleMenu(name: 'filter' | 'date'): void {
    this.openMenu.set(this.openMenu() === name ? null : name);
  }

  // Downloads every filtered lead, not only the current page, as leads.csv.
  download(): void {
    const csv = leadsToCsv(this.matchingLeads());
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'leads.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  // Reads the From date input.
  onFrom(event: Event): void {
    this.setFrom((event.target as HTMLInputElement).value);
  }

  // Reads the To date input.
  onTo(event: Event): void {
    this.setTo((event.target as HTMLInputElement).value);
  }
}
