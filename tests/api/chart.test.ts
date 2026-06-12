import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '../../src/app/api/chart/route';
import { NextRequest } from 'next/server';
import { mockPrisma } from '../setup';

describe('GET /api/chart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns daily reclamations for charttype=day', async () => {
    const data = [{ id: 1, date_reclamation: new Date() }];
    mockPrisma.reclamation.findMany.mockResolvedValue(data);

    const request = new NextRequest('http://localhost/api/chart?charttype=day');
    const response = await GET(request);
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.data).toEqual([{ id: 1, date_reclamation: data[0].date_reclamation.toISOString() }]);
    expect(mockPrisma.reclamation.findMany).toHaveBeenCalled();
  });

  it('returns weekly reclamations for charttype=week with 404 status', async () => {
    const data = [{ id: 1 }];
    mockPrisma.reclamation.findMany.mockResolvedValue(data);

    const request = new NextRequest('http://localhost/api/chart?charttype=week');
    const response = await GET(request);
    const result = await response.json();

    expect(response.status).toBe(404);
    expect(result.data).toEqual(data);
  });

  it('returns 404 for unknown charttype', async () => {
    const request = new NextRequest('http://localhost/api/chart?charttype=year');
    const response = await GET(request);
    const result = await response.json();

    expect(response.status).toBe(404);
    expect(result.data).toBe('No Data Found For this chart was found');
  });
});
