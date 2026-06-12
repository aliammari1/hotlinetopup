import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET, POST } from '../../src/app/api/reclamations/route';
import { NextRequest } from 'next/server';
import { mockPrisma } from '../setup';

describe('GET /api/reclamations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns reclamations by numero_serie', async () => {
    const reclamations = [
      { id: 1, numero_serie: '12345', msisdn_client: '21612345678' },
    ];
    mockPrisma.reclamation.findMany.mockResolvedValue(reclamations);

    const request = new NextRequest('http://localhost/api/reclamations?search=12345&offset=0');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.reclamations).toEqual(reclamations);
    expect(data.totalReclamations).toBe(1);
    expect(mockPrisma.reclamation.findMany).toHaveBeenCalledWith({
      skip: 0,
      where: { OR: [{ numero_serie: { equals: '12345' } }] },
    });
  });

  it('returns empty array when no match', async () => {
    mockPrisma.reclamation.findMany.mockResolvedValue([]);

    const request = new NextRequest('http://localhost/api/reclamations?search=99999&offset=0');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.reclamations).toEqual([]);
    expect(data.newOffset).toBeNull();
  });
});

describe('POST /api/reclamations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a single reclamation', async () => {
    mockPrisma.reclamation.create.mockResolvedValue({ id: 1 });

    const request = new NextRequest('http://localhost/api/reclamations', {
      method: 'POST',
      body: JSON.stringify({ count: 1, data: { msisdn_client: '21612345678' } }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.reclamation.create).toHaveBeenCalled();
  });

  it('creates multiple reclamations', async () => {
    mockPrisma.reclamation.createMany.mockResolvedValue({ count: 2 });

    const request = new NextRequest('http://localhost/api/reclamations', {
      method: 'POST',
      body: JSON.stringify({ count: 2, data: [{ msisdn_client: '2161' }, { msisdn_client: '2162' }] }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.reclamation.createMany).toHaveBeenCalled();
  });

  it('returns 500 on error', async () => {
    mockPrisma.reclamation.create.mockRejectedValue(new Error('fail'));

    const request = new NextRequest('http://localhost/api/reclamations', {
      method: 'POST',
      body: JSON.stringify({ count: 1, data: {} }),
    });
    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('Failed to create reclamation(s)');
  });
});
