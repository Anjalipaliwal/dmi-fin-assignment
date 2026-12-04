// The four stage cards and the shape of one lead. The dashboard counts and labels rows from this.
export const LEAD_STATUSES = ['Pending', 'Active', 'Rejected', 'Disbursed'] as const;

export const STAGE_CARDS = [
  {
    id: 'submission',
    label: 'Submission',
    color: 'green',
    stages: [
      { id: 'pending-submission', label: 'Pending for Submission' },
      { id: 'lead-submitted', label: 'Lead Submitted' },
      { id: 'declupe-pass', label: 'Declupe Pass' },
    ],
  },
  {
    id: 'decision',
    label: 'Decision',
    color: 'purple',
    stages: [
      { id: 'decision-trigger', label: 'Decision Trigger Initiate' },
      { id: 'decision-approved', label: 'Decision Approved' },
      { id: 'offer-accepted', label: 'Offer Accepted' },
    ],
  },
  {
    id: 'kyc',
    label: 'KYC',
    color: 'slate',
    stages: [
      { id: 'kyc-approved', label: 'KYC Approved' },
      { id: 'mandate-registered', label: 'Mandate Registered' },
      { id: 'agreement-signed', label: 'Agreement Signed' },
    ],
  },
  {
    id: 'disbursement',
    label: 'Disbursement',
    color: 'rose',
    stages: [
      { id: 'agreement-signed-disb', label: 'Agreement Signed' },
      { id: 'disbursement-initiated', label: 'Disbursement Initiated' },
      { id: 'disbursement', label: 'Disbursement' },
    ],
  },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type StageId = (typeof STAGE_CARDS)[number]['stages'][number]['id'];
export type StageCard = (typeof STAGE_CARDS)[number];

export interface Lead {
  id: string;
  name: string;
  leadId: string;
  createdOn: string;
  status: LeadStatus;
  stage: StageId;
}

const STAGES = STAGE_CARDS.flatMap((card) => [...card.stages]);

// Display name for a stage id, used in the CSV export.
export function stageLabel(id: StageId): string {
  return STAGES.find((stage) => stage.id === id)?.label ?? id;
}

// A zero for every stage, so the coloured cards can add one per lead.
export function zeroStageCounts(): Record<StageId, number> {
  const counts = {} as Record<StageId, number>;
  for (const stage of STAGES) counts[stage.id] = 0;
  return counts;
}
