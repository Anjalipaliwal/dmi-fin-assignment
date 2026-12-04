// Shape of one loan application, plus the status and type lists used by the filters.
export const LOAN_TYPES = ['Personal', 'Business', 'Home'] as const;
export const LOAN_STATUSES = ['Pending', 'Under Review', 'Approved', 'Rejected'] as const;

export type LoanType = (typeof LOAN_TYPES)[number];
export type LoanStatus = (typeof LOAN_STATUSES)[number];

export function isLoanStatus(value: string): value is LoanStatus {
  return (LOAN_STATUSES as readonly string[]).includes(value);
}

export interface LoanApplication {
  id: string;
  applicantName: string;
  loanType: LoanType;
  amount: number;
  status: LoanStatus;
  appliedDate: string;
  creditScore: number;
  assignedTo: string;
  remarks: string;
  city: string;
  phone: string;
  tenureMonths: number;
  purpose: string;
  employment: string;
}

export interface LoanSummary {
  total: number;
  pipelineAmount: number;
  approvalRate: number | null;
}
