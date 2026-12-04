// Right-hand panel for the loan the user selected. Confirms a status change before applying it.
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnChanges,
  output,
  signal,
} from '@angular/core';
import { isLoanStatus, LOAN_STATUSES, LoanApplication, LoanStatus } from '../loan.model';
import { trapTab } from '../../../shared/focus-trap';
import { formatDate, formatRupees, formatPhone, formatTenure } from '../../../shared/format';
import { CreditScore } from '../credit-score/credit-score';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-selected-loan',
  imports: [CreditScore, ConfirmDialog],
  templateUrl: './selected-loan.html',
  styleUrl: './selected-loan.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectedLoan implements OnChanges {
  loan = input.required<LoanApplication>();
  closed = output<void>();
  statusApplied = output<LoanStatus>();

  private host = inject(ElementRef<HTMLElement>);
  statuses = LOAN_STATUSES;
  formatRupees = formatRupees;
  formatDate = formatDate;
  formatPhone = formatPhone;
  formatTenure = formatTenure;
  chosenStatus = signal<LoanStatus>('Pending');
  showConfirm = signal(false);

  // Locks page scroll, closes on Escape, keeps Tab inside the panel, and focuses Close.
  constructor() {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (this.showConfirm()) this.cancel();
        else this.closed.emit();
        return;
      }
      if (this.showConfirm()) return;
      trapTab(event, this.host.nativeElement.querySelector('.drawer'));
    };
    document.addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    });
    afterNextRender(() => {
      const host = this.host.nativeElement as HTMLElement;
      host.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    });
  }

  // Resets the dropdown to the loan's real status whenever a different file is opened.
  ngOnChanges(): void {
    this.chosenStatus.set(this.loan().status);
    this.showConfirm.set(false);
  }

  // Stores the dropdown choice and asks for confirmation when it differs from the current status.
  pickStatus(status: string): void {
    if (!isLoanStatus(status)) return;
    this.chosenStatus.set(status);
    this.showConfirm.set(status !== this.loan().status);
  }

  // Opens the confirmation if Update status is pressed with a new value.
  askToUpdate(): void {
    if (this.chosenStatus() !== this.loan().status) this.showConfirm.set(true);
  }

  // Tells the page to keep the new status. The page does not write it to the API.
  confirm(): void {
    this.statusApplied.emit(this.chosenStatus());
    this.showConfirm.set(false);
    this.focusStatus();
  }

  // Puts the dropdown back and closes the confirmation.
  cancel(): void {
    this.chosenStatus.set(this.loan().status);
    this.showConfirm.set(false);
    this.focusStatus();
  }

  // Returns focus to the status dropdown after the confirmation closes.
  private focusStatus(): void {
    this.host.nativeElement.querySelector('[data-status-select]')?.focus();
  }

  // Reads the value of the status select.
  selectValue(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }
}
