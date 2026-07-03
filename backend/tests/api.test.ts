import request from 'supertest';

const mockPrisma = {
  tenant: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
  lead: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
  },
  leadEvent: {
    create: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  $queryRaw: jest.fn(),
  $disconnect: jest.fn(),
};

const mockQueueAdd = jest.fn();

jest.mock('../src/db/prisma', () => ({ prisma: mockPrisma }));
jest.mock('../src/modules/queues/lead-events.queue', () => ({
  LEAD_EVENTS_QUEUE: 'lead-events',
  redisConnection: { host: 'localhost', port: 6379 },
  leadEventsQueue: { add: mockQueueAdd, close: jest.fn() },
}));

import { app } from '../src/app';

const tenantId = '11111111-1111-4111-8111-111111111111';
const otherTenantId = '22222222-2222-4222-8222-222222222222';
const leadId = '33333333-3333-4333-8333-333333333333';
const eventId = '44444444-4444-4444-8444-444444444444';
const now = new Date('2025-01-01T00:00:00.000Z');

const tenant = { id: tenantId, name: 'Acme SaaS', createdAt: now, updatedAt: now };
const lead = {
  id: leadId,
  tenantId,
  name: 'John Doe',
  email: 'john@example.com',
  score: 0,
  status: 'COLD',
  createdAt: now,
  updatedAt: now,
};

describe('lead scoring API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a tenant', async () => {
    mockPrisma.tenant.create.mockResolvedValue(tenant);

    const response = await request(app).post('/tenants').send({ name: 'Acme SaaS' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: tenantId, name: 'Acme SaaS' });
    expect(mockPrisma.tenant.create).toHaveBeenCalledWith({ data: { name: 'Acme SaaS' } });
  });

  it('creates a lead inside an existing tenant', async () => {
    mockPrisma.tenant.findUnique.mockResolvedValue(tenant);
    mockPrisma.lead.create.mockResolvedValue(lead);

    const response = await request(app).post('/leads').send({
      tenantId,
      name: 'John Doe',
      email: 'JOHN@example.com',
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: leadId, tenantId, score: 0, status: 'COLD' });
    expect(mockPrisma.lead.create).toHaveBeenCalledWith({
      data: { tenantId, name: 'John Doe', email: 'john@example.com' },
    });
  });

  it('rejects lead creation when the tenant does not exist', async () => {
    mockPrisma.tenant.findUnique.mockResolvedValue(null);

    const response = await request(app).post('/leads').send({
      tenantId,
      name: 'John Doe',
      email: 'john@example.com',
    });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('TENANT_NOT_FOUND');
    expect(mockPrisma.lead.create).not.toHaveBeenCalled();
  });

  it('creates and enqueues an event', async () => {
    const event = {
      id: eventId,
      tenantId,
      leadId,
      eventType: 'PRICING_PAGE_VIEWED',
      scoreDelta: 20,
      processedAt: null,
      createdAt: now,
    };
    mockPrisma.tenant.findUnique.mockResolvedValue(tenant);
    mockPrisma.lead.findUnique.mockResolvedValue(lead);
    mockPrisma.leadEvent.create.mockResolvedValue(event);
    mockQueueAdd.mockResolvedValue({ id: eventId });

    const response = await request(app).post('/events').send({
      tenantId,
      leadId,
      eventType: 'PRICING_PAGE_VIEWED',
    });

    expect(response.status).toBe(202);
    expect(response.body).toMatchObject({ id: eventId, scoreDelta: 20, processedAt: null });
    expect(mockQueueAdd).toHaveBeenCalledWith(
      'process-lead-event',
      { eventId, tenantId, leadId },
      { jobId: eventId },
    );
  });

  it('rejects an event when the lead does not belong to the tenant', async () => {
    mockPrisma.tenant.findUnique.mockResolvedValue({ ...tenant, id: otherTenantId });
    mockPrisma.lead.findUnique.mockResolvedValue(null);

    const response = await request(app).post('/events').send({
      tenantId: otherTenantId,
      leadId,
      eventType: 'DEMO_REQUESTED',
    });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('LEAD_NOT_FOUND');
    expect(mockPrisma.lead.findUnique).toHaveBeenCalledWith({
      where: { id_tenantId: { id: leadId, tenantId: otherTenantId } },
    });
    expect(mockPrisma.leadEvent.create).not.toHaveBeenCalled();
    expect(mockQueueAdd).not.toHaveBeenCalled();
  });

  it('gets leads strictly scoped by tenantId', async () => {
    mockPrisma.lead.findMany.mockResolvedValue([lead]);

    const response = await request(app).get('/leads').query({ tenantId });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(mockPrisma.lead.findMany).toHaveBeenCalledWith({
      where: { tenantId },
      orderBy: [{ score: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('returns dashboard stats for one tenant', async () => {
    mockPrisma.lead.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(2);
    mockPrisma.lead.aggregate.mockResolvedValue({ _avg: { score: 41.6 } });
    mockPrisma.leadEvent.count.mockResolvedValue(25);

    const response = await request(app).get('/dashboard/stats').query({ tenantId });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      totalLeads: 10,
      hotLeads: 3,
      warmLeads: 5,
      coldLeads: 2,
      averageScore: 42,
      eventsProcessed: 25,
    });
    expect(mockPrisma.leadEvent.count).toHaveBeenCalledWith({
      where: { tenantId, processedAt: { not: null } },
    });
  });

  it('returns 400 for invalid request data', async () => {
    const response = await request(app).post('/tenants').send({ name: '' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
