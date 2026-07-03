export type LeadStatus = 'COLD' | 'WARM' | 'HOT';
export type EventType =
  | 'PRICING_PAGE_VIEWED'
  | 'FORM_SUBMITTED'
  | 'EMAIL_OPENED'
  | 'DEMO_REQUESTED'
  | 'CHECKOUT_STARTED';

export interface Tenant {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadEvent {
  id: string;
  tenantId: string;
  leadId: string;
  eventType: EventType;
  scoreDelta: number;
  processedAt: string | null;
  createdAt: string;
}

export interface Lead {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  score: number;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  events?: LeadEvent[];
}

export interface DashboardStats {
  totalLeads: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  averageScore: number;
  eventsProcessed: number;
}
