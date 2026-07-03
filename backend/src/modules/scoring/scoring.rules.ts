import { EventType } from '@prisma/client';

export const SCORING_RULES = {
  PRICING_PAGE_VIEWED: 20,
  FORM_SUBMITTED: 40,
  EMAIL_OPENED: 10,
  DEMO_REQUESTED: 50,
  CHECKOUT_STARTED: 35,
} satisfies Record<EventType, number>;
