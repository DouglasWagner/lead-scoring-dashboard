import { LeadStatus } from '@prisma/client';

export function statusForScore(score: number): LeadStatus {
  if (score > 70) return LeadStatus.HOT;
  if (score > 30) return LeadStatus.WARM;
  return LeadStatus.COLD;
}
