// Writes db/db.json and db/leads.csv. The same seed always produces the same 18 loans and 250 leads.
import { mkdir, writeFile } from 'node:fs/promises';

const applications = [
  ['LA-2024-0041', 'Priya Sharma', 'Personal', 450000, 'Under Review', '2024-11-03', 724, 'Rahul Menon', 'Salary slips for October are still outstanding.', 'Pune', '9845012341', 36, 'Medical expenses', 'Salaried'],
  ['LA-2024-0038', 'Arvind Kapoor', 'Home', 6200000, 'Pending', '2024-10-18', 781, 'Sneha Iyer', 'Valuation visit is booked for 21 November.', 'Bengaluru', '9880122104', 240, 'Purchase of a flat', 'Salaried'],
  ['LA-2024-0022', 'Meera Nair', 'Business', 1800000, 'Approved', '2024-09-02', 802, 'Rahul Menon', 'Current account credits and GST returns tie out.', 'Kochi', '9744120098', 48, 'Working capital', 'Self-employed'],
  ['LA-2024-0019', 'Imran Qureshi', 'Personal', 250000, 'Rejected', '2024-08-21', 612, 'Anjali Deshpande', 'Fixed obligations take the file over the FOIR cap.', 'Hyderabad', '9030011288', 24, 'Home renovation', 'Salaried'],
  ['LA-2024-0044', 'Lakshmi Venkatesh', 'Home', 8750000, 'Under Review', '2024-11-12', 756, 'Vikram Sethi', 'Legal is waiting on the society share certificate.', 'Chennai', '9840099112', 300, 'Builder floor', 'Salaried'],
  ['LA-2024-0048', 'Rohan Desai', 'Business', 3200000, 'Pending', '2024-11-20', 698, 'Sneha Iyer', 'GST returns for FY24 were requested from the CA.', 'Ahmedabad', '9825003341', 36, 'Equipment purchase', 'Self-employed'],
  ['LA-2024-0014', 'Fatima Sheikh', 'Personal', 175000, 'Approved', '2024-07-30', 741, 'Anjali Deshpande', 'Existing customer. Top-up sits inside policy.', 'Nagpur', '9923011456', 18, 'Education', 'Salaried'],
  ['LA-2024-0011', 'Kabir Malhotra', 'Home', 4500000, 'Rejected', '2024-06-14', 640, 'Vikram Sethi', 'The property sits in a restricted municipal zone.', 'Gurugram', '9810077120', 180, 'Resale purchase', 'Salaried'],
  ['LA-2024-0040', 'Ananya Iyer', 'Personal', 600000, 'Under Review', '2024-11-01', 733, 'Rahul Menon', 'Bureau address does not match the office visit.', 'Mysuru', '9741102284', 48, 'Wedding', 'Salaried'],
  ['LA-2024-0033', 'Suresh Babu', 'Business', 950000, 'Approved', '2024-10-05', 768, 'Sneha Iyer', 'Udyam certificate was checked on the portal.', 'Coimbatore', '9843017765', 36, 'Inventory', 'Self-employed'],
  ['LA-2024-0051', 'Neha Kulkarni', 'Personal', 320000, 'Pending', '2024-11-25', 705, 'Anjali Deshpande', 'Key fact statement is with the customer for e-sign.', 'Mumbai', '9833120455', 36, 'Consumer durables', 'Salaried'],
  ['LA-2024-0036', 'Harpreet Singh', 'Business', 5400000, 'Under Review', '2024-10-28', 688, 'Vikram Sethi', 'Current account credits are thin in Q2.', 'Ludhiana', '9815012390', 60, 'Workshop expansion', 'Self-employed'],
  ['LA-2024-0028', 'Divya Menon', 'Home', 2900000, 'Approved', '2024-09-19', 815, 'Rahul Menon', 'Sanctioned at 8.65 percent for 20 years.', 'Thiruvananthapuram', '9746093312', 240, 'Plot and construction', 'Salaried'],
  ['LA-2024-0007', 'Aditya Joshi', 'Personal', 90000, 'Rejected', '2024-05-11', 548, 'Anjali Deshpande', 'Score is below the program cut-off of 650.', 'Indore', '9893012244', 12, 'Personal expenses', 'Salaried'],
  ['LA-2024-0049', 'Ritu Agarwal', 'Home', 7100000, 'Pending', '2024-11-22', 772, 'Sneha Iyer', 'Builder NOC is not on the file yet.', 'Noida', '9810457781', 240, 'Under-construction flat', 'Salaried'],
  ['LA-2024-0042', 'Mohammed Irfan', 'Business', 2100000, 'Under Review', '2024-11-08', 711, 'Vikram Sethi', 'Co-applicant KYC is still in transit.', 'Jaipur', '9929013348', 48, 'Working capital', 'Self-employed'],
  ['LA-2024-0024', 'Kavya Reddy', 'Personal', 520000, 'Approved', '2024-08-09', 790, 'Rahul Menon', 'Cleared with the standard conditions.', 'Hyderabad', '9908012267', 36, 'Medical treatment', 'Salaried'],
  ['LA-2024-0052', 'Thomas George', 'Home', 3800000, 'Pending', '2024-11-27', 749, 'Sneha Iyer', 'Banking program. Six-month statement is due.', 'Kochi', '9847015530', 216, 'Home improvement', 'Self-employed'],
].map(
  ([id, applicantName, loanType, amount, status, appliedDate, creditScore, assignedTo, remarks, city, phone, tenureMonths, purpose, employment]) => ({
    id, applicantName, loanType, amount, status, appliedDate, creditScore, assignedTo, remarks, city, phone, tenureMonths, purpose, employment,
  }),
);

const stagePlan = [
  ['pending-submission', 32],
  ['lead-submitted', 36],
  ['declupe-pass', 28],
  ['decision-trigger', 24],
  ['decision-approved', 22],
  ['offer-accepted', 20],
  ['kyc-approved', 18],
  ['mandate-registered', 16],
  ['agreement-signed', 14],
  ['agreement-signed-disb', 14],
  ['disbursement-initiated', 14],
  ['disbursement', 12],
];

const featured = [
  ['Finverge Labs', 'DMI1938WK2', '2025-07-06', 'Pending'],
  ['Zentora Tech', 'DMI9283KWJ', '2025-07-05', 'Active'],
  ['CredoraX Solutions', 'DMI4410HT3', '2025-07-05', 'Rejected'],
  ['BharatNest Ventures', 'DMI7721QM8', '2025-07-05', 'Disbursed'],
  ['NiroGenix Health', 'DMI3304LP2', '2025-07-05', 'Active'],
  ['YantraGrid Systems', 'DMI6159RD7', '2025-07-05', 'Pending'],
  ['Aayati Digital', 'DMI2846NB1', '2025-07-05', 'Active'],
  ['Vridhi AI Pvt Ltd', 'DMI5072YC4', '2025-07-05', 'Pending'],
  ['Tatsam Mobility', 'DMI8635SF9', '2025-07-05', 'Disbursed'],
];

const stems = ['Finverge', 'Zentora', 'CredoraX', 'BharatNest', 'NiroGenix', 'YantraGrid', 'Aayati', 'Vridhi', 'Tatsam', 'Meridian', 'Kaveri', 'Suryoday', 'Northline', 'Oaklane', 'Pinnacle', 'Indusbridge', 'Malabar', 'Deccan', 'Aravali', 'Nilgiri', 'Godavari', 'Sahyadri', 'Konkan', 'Marwar', 'Awadh', 'Kutchline', 'Doonhill', 'Terai', 'Malwa', 'Coromandel'];
const endings = ['Labs', 'Systems', 'Health', 'Mobility', 'Digital', 'Ventures', 'Solutions', 'Logistics', 'Textiles', 'Foods'];

// Repeatable random number from 0 to 1. The seed 20241103 makes every run identical.
function mulberry32(seed) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20241103);
const usedIds = new Set(featured.map((row) => row[1]));
const featuredNames = new Set(featured.map((row) => row[0]));

// Builds a unique DMI lead id such as DMI1938WK2.
function leadId() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (let attempt = 0; attempt < 10000; attempt += 1) {
    const digits = String(Math.floor(rand() * 10000)).padStart(4, '0');
    const id = `DMI${digits}${letters[Math.floor(rand() * letters.length)]}${letters[Math.floor(rand() * letters.length)]}${Math.floor(rand() * 10)}`;
    if (!usedIds.has(id)) {
      usedIds.add(id);
      return id;
    }
  }
  throw new Error('Could not mint a lead id');
}

// Picks Pending, Active, Rejected, or Disbursed for a stage.
function statusFor(stage) {
  if (stage === 'disbursement') return rand() < 0.75 ? 'Disbursed' : 'Active';
  if (stage === 'pending-submission') return rand() < 0.7 ? 'Pending' : 'Active';
  const roll = rand();
  if (roll < 0.12) return 'Rejected';
  if (roll < 0.42) return 'Pending';
  if (roll < 0.72) return 'Active';
  return 'Disbursed';
}

// A date in 2025, used for generated leads that are not the featured first page.
function olderDate() {
  const day = new Date(Date.UTC(2025, 0, 6));
  day.setUTCDate(day.getUTCDate() + Math.floor(rand() * 170));
  return day.toISOString().slice(0, 10);
}

const names = [];
for (const stem of stems) {
  for (const ending of endings) {
    const name = `${stem} ${ending}`;
    if (!featuredNames.has(name)) names.push(name);
  }
}
for (let i = names.length - 1; i > 0; i -= 1) {
  const j = Math.floor(rand() * (i + 1));
  [names[i], names[j]] = [names[j], names[i]];
}

const leads = [];
let nameIndex = 0;
for (const [stage, count] of stagePlan) {
  const bucket = [];
  if (stage === 'lead-submitted') {
    for (const [name, id, createdOn, status] of featured) {
      bucket.push({ id, name, leadId: id, createdOn, status, stage });
    }
  }
  while (bucket.length < count) {
    const name = names[nameIndex % names.length];
    nameIndex += 1;
    const id = leadId();
    bucket.push({ id, name, leadId: id, createdOn: olderDate(), status: statusFor(stage), stage });
  }
  leads.push(...bucket);
}

if (applications.length < 15) throw new Error('Need at least 15 applications');
if (leads.length !== 250) throw new Error(`Expected 250 leads, got ${leads.length}`);
if (new Set(leads.map((lead) => lead.id)).size !== leads.length) throw new Error('Lead ids collided');

const csv = [
  'Lead Name,Lead ID,Lead Creation Date,Status,Stage',
  ...leads.map((lead) => [lead.name, lead.leadId, lead.createdOn, lead.status, lead.stage].join(',')),
].join('\n');

await mkdir('db', { recursive: true });
await writeFile('db/db.json', `${JSON.stringify({ applications, leads }, null, 2)}\n`);
await writeFile('db/leads.csv', `${csv}\n`);
console.log(`Wrote ${applications.length} applications and ${leads.length} leads.`);
