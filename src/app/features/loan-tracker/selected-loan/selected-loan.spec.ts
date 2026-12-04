// Update status stays disabled until the dropdown moves off the loan's current status.
import { TestBed } from '@angular/core/testing';
import { LoanApplication } from '../loan.model';
import { SelectedLoan } from './selected-loan';

function loan(status: LoanApplication['status']): LoanApplication {
  return {
    id: 'LA-2024-0041',
    applicantName: 'Priya Sharma',
    loanType: 'Personal',
    amount: 450000,
    status,
    appliedDate: '2024-11-03',
    creditScore: 724,
    assignedTo: 'Rahul Menon',
    remarks: 'n',
    city: 'Pune',
    phone: '9845012341',
    tenureMonths: 36,
    purpose: 'Test',
    employment: 'Salaried',
  };
}

describe('selected loan', () => {
  it('keeps Update status disabled until a different status is chosen', async () => {
    await TestBed.configureTestingModule({ imports: [SelectedLoan] }).compileComponents();
    const fixture = TestBed.createComponent(SelectedLoan);
    fixture.componentRef.setInput('loan', loan('Under Review'));
    fixture.detectChanges();

    const update = fixture.nativeElement.querySelector('form .btn-primary') as HTMLButtonElement;
    expect(update.disabled).toBe(true);

    fixture.componentInstance.pickStatus('Approved');
    fixture.detectChanges();
    expect(update.disabled).toBe(false);
    expect(fixture.componentInstance.showConfirm()).toBe(true);
  });
});
