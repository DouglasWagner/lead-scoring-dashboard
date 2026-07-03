import { Router } from 'express';
import { createTenant, listTenants } from './tenant.controller';

export const tenantRoutes = Router();

tenantRoutes.post('/', createTenant);
tenantRoutes.get('/', listTenants);
