// Checks the loan summary, filter, and sort without opening the page.
import { describe, expect, it } from 'vitest';
import { LoanApplication } from './loan.model';
import { filterLoans, sortLoans, summarize } from './loan-list';

// One fake loan. Fields passed in replace the defaults.
function loan(partial: Partial<LoanApplication>): LoanApplication {
  return {
    id: 'LA-1',
    applicantName: 'A',
    loanType: 'Personal',
    amount: 1000,
    status: 'Pending',
    appliedDate: '2024-01-01',
    creditScore: 700,
    assignedTo: 'X',
    remarks: 'n',
    city: 'Pune',
    phone: '9000000000',
    tenureMonths: 12,
    purpose: 'Test',
    employment: 'Salaried',
    ...partial,
  };
}

describe('loan list', () => {
  const rows = [
    loan({ id: 'a', applicantName: 'Asha', amount: 100, status: 'Approved', appliedDate: '2024-03-01' }),
    loan({ id: 'b', applicantName: 'Bala', amount: 50, status: 'Pending', appliedDate: '2024-05-01', loanType: 'Home' }),
    loan({ id: 'c', applicantName: 'Chaya', amount: 25, status: 'Under Review', appliedDate: '2024-04-01' }),
    loan({ id: 'd', applicantName: 'Dev', amount: 10, status: 'Rejected', appliedDate: '2024-02-01', loanType: 'Business' }),
  ];

  it('keeps decided files out of the pipeline and rates approval against the whole book', () => {
    expect(summarize(rows)).toEqual({ total: 4, pipelineAmount: 75, approvalRate: 25 });
    expect(summarize([])).toEqual({ total: 0, pipelineAmount: 0, approvalRate: null });
  });

  it('filters by status and type together', () => {
    expect(filterLoans(rows, 'Pending', 'Home').map((row) => row.id)).toEqual(['b']);
    expect(filterLoans(rows, 'Rejected', 'Home')).toEqual([]);
  });

  it('sorts by amount and applied date without mutating the source', () => {
    const byAmount = sortLoans(rows, 'amount-desc').map((row) => row.id);
    expect(byAmount).toEqual(['a', 'b', 'c', 'd']);
    expect(sortLoans(rows, 'applied-asc').map((row) => row.id)).toEqual(['d', 'a', 'c', 'b']);
    expect(rows.map((row) => row.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('totals the full book even when the cards are filtered', () => {
    expect(filterLoans(rows, 'Pending', 'Home').map((row) => row.id)).toEqual(['b']);
    expect(summarize(rows)).toEqual({ total: 4, pipelineAmount: 75, approvalRate: 25 });
  });
});
