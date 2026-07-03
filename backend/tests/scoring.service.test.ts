import { LeadStatus } from '@prisma/client';
import { statusForScore } from '../src/modules/scoring/scoring.service';

describe('statusForScore', () => {
  it.each([
    [0, LeadStatus.COLD],
    [30, LeadStatus.COLD],
    [31, LeadStatus.WARM],
    [70, LeadStatus.WARM],
    [71, LeadStatus.HOT],
  ])('maps score %i to %s', (score, expected) => {
    expect(statusForScore(score)).toBe(expected);
  });
});
