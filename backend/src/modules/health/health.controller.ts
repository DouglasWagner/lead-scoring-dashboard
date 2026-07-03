import { Request, Response } from 'express';
import Redis from 'ioredis';
import { env } from '../../config/env';
import { prisma } from '../../db/prisma';

export const healthRedis = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

async function pingRedis(): Promise<string> {
  if (healthRedis.status === 'wait') await healthRedis.connect();
  return healthRedis.ping();
}

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const checks = await Promise.allSettled([
    prisma.$queryRaw`SELECT 1`,
    pingRedis(),
  ]);
  const healthy = checks.every((check) => check.status === 'fulfilled');

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    checks: {
      postgres: checks[0].status === 'fulfilled' ? 'up' : 'down',
      redis: checks[1].status === 'fulfilled' ? 'up' : 'down',
    },
  });
}
