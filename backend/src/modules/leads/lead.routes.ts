import { Router } from 'express';
import { createLead, getLead, listLeads } from './lead.controller';

export const leadRoutes = Router();

leadRoutes.post('/', createLead);
leadRoutes.get('/', listLeads);
leadRoutes.get('/:leadId', getLead);
