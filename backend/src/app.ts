import cors from 'cors';
import express from 'express';
import { errorHandler } from './middlewares/error-handler';
import { httpLogger, logRequest } from './middlewares/request-logger';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes';
import { eventRoutes } from './modules/events/event.routes';
import { healthRoutes } from './modules/health/health.routes';
import { leadRoutes } from './modules/leads/lead.routes';
import { tenantRoutes } from './modules/tenants/tenant.routes';
import { AppError } from './shared/AppError';

export const app = express();

app.disable('x-powered-by');
app.use(httpLogger);
app.use(logRequest);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use('/health', healthRoutes);
app.use('/tenants', tenantRoutes);
app.use('/leads', leadRoutes);
app.use('/events', eventRoutes);
app.use('/dashboard', dashboardRoutes);

app.use((_req, _res, next) => next(new AppError('Route not found', 404, 'ROUTE_NOT_FOUND')));
app.use(errorHandler);
