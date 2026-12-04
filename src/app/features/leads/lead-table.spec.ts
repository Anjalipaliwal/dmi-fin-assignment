// Checks lead filtering, paging, and CSV quoting without opening the dashboard.
import { describe, expect, it } from 'vitest';
import { Lead } from './lead.model';
import { filterLeads, leadsToCsv, paginate } from './lead-table';

// One fake lead. Fields passed in replace the defaults.
function lead(partial: Partial<Lead>): Lead {
  return {
    id: 'DMI1000AA1',
    name: 'Finverge Labs',
    leadId: 'DMI1000AA1',
    createdOn: '2025-07-06',
    status: 'Pending',
    stage: 'lead-submitted',
    ...partial,
  };
}

describe('lead table', () => {
  const rows = [
    lead({ id: '1', name: 'Finverge Labs', createdOn: '2025-07-06', status: 'Pending' }),
    lead({ id: '2', name: 'Zentora Tech', leadId: 'DMI2222BB2', createdOn: '2025-07-05', status: 'Active' }),
    lead({ id: '3', name: 'Acme, East', createdOn: '2025-06-01', status: 'Rejected', stage: 'kyc-approved' }),
  ];

  it('keeps the selected stage, search, status, and date range', () => {
    const visible = filterLeads(rows, {
      stage: 'lead-submitted',
      text: 'dmi2222',
      statuses: ['Active'],
      from: '2025-07-01',
      to: '2025-07-31',
    });
    expect(visible.map((row) => row.id)).toEqual(['2']);
  });

  it('returns the rows for the requested page', () => {
    expect(paginate([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4]);
  });

  it('quotes csv cells that contain a comma', () => {
    expect(leadsToCsv([rows[2]])).toContain('"Acme, East"');
  });
});
