// Shared display formatters. Amounts, dates, phones, tenure, and file size.
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const displayDate = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

// Rupees with the Indian grouping, no paise. Example: ₹4,50,000.
export function formatRupees(amount: number): string {
  return rupees.format(amount);
}

// Turns 2024-11-03 into 03 Nov 2024. Returns the original text if it is not a date.
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  return displayDate.format(new Date(year, month - 1, day));
}

// One decimal and a percent sign. Null, used for an empty book, becomes a dash.
export function formatPercent(value: number | null): string {
  if (value === null) return '—';
  return `${value.toFixed(1)}%`;
}

// Groups a 10-digit mobile number as +91 98450 12341.
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

// Whole years when the months divide by 12, otherwise the month count.
export function formatTenure(months: number): string {
  if (months >= 12 && months % 12 === 0) {
    const years = months / 12;
    return `${years} ${years === 1 ? 'year' : 'years'}`;
  }
  return `${months} months`;
}

// Bytes, KB, or MB for a chosen KYB file.
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
