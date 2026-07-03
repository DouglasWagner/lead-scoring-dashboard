import { Prisma } from '@prisma/client';
import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../shared/AppError';
import { logger } from '../shared/logger';

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof ZodError) {
    req.log.warn({ issues: error.issues }, 'validation error');
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: error.issues },
    });
    return;
  }

  if (error instanceof AppError) {
    req.log.warn({ code: error.code, details: error.details }, error.message);
    res.status(error.statusCode).json({
      error: { code: error.code, message: error.message, details: error.details },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    req.log.warn({ target: error.meta?.target }, 'unique constraint violation');
    res.status(409).json({
      error: { code: 'CONFLICT', message: 'A record with these values already exists' },
    });
    return;
  }

  logger.error({ err: error, requestId: req.id }, 'unexpected error');
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
};
