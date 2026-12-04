// Filter, page, and CSV helpers for the leads table.
import { Lead, StageId, stageLabel } from './lead.model';

export const PAGE_SIZE = 9;

export interface LeadFilters {
  stage: StageId;
  text: string;
  statuses: readonly string[];
  from: string;
  to: string;
}

// Keeps leads on the chosen stage that also match search, statuses, and dates. Newest first.
export function filterLeads(leads: readonly Lead[], filters: LeadFilters): Lead[] {
  const text = filters.text.trim().toLowerCase();
  return leads
    .filter((lead) => {
      if (lead.stage !== filters.stage) return false;
      if (filters.statuses.length > 0 && !filters.statuses.includes(lead.status)) return false;
      if (filters.from && lead.createdOn < filters.from) return false;
      if (filters.to && lead.createdOn > filters.to) return false;
      if (text && !`${lead.name} ${lead.leadId}`.toLowerCase().includes(text)) return false;
      return true;
    })
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn) || a.name.localeCompare(b.name));
}

// Returns one page of rows. Page 0 is the first page.
export function paginate<T>(rows: readonly T[], page: number, pageSize: number): T[] {
  const start = Math.max(0, page) * pageSize;
  return rows.slice(start, start + pageSize);
}

// Wraps a CSV cell in quotes when it contains a comma, quote, or newline.
function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

// Builds the download file for the filtered leads.
export function leadsToCsv(rows: readonly Lead[]): string {
  const header = ['Lead Name', 'Lead ID', 'Lead Creation Date', 'Status', 'Stage'];
  const lines = rows.map((row) =>
    [row.name, row.leadId, row.createdOn, row.status, stageLabel(row.stage)].map(csvCell).join(','),
  );
  return [header.join(','), ...lines].join('\n');
}
