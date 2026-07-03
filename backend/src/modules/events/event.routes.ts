import { Router } from 'express';
import { createEvent, listEvents } from './event.controller';

export const eventRoutes = Router();

eventRoutes.post('/', createEvent);
eventRoutes.get('/', listEvents);
