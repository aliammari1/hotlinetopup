import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET, POST } from '../../src/app/api/excel/route';
import { NextRequest } from 'next/server';
import { mockPrisma } from '../setup';
import { Prisma } from '@prisma/client';

describe('GET /api/excel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exports users with pagination', async () => {
    const users = [{ id: 1, email: 'a@example.com' }];
    mockPrisma.user.findMany.mockResolvedValue(users);
    mockPrisma.user.count.mockResolvedValue(5);

    const request = new NextRequest('http://localhost/api/excel?modelname=User&offset=0&take=10');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toEqual(users);
    expect(data.count).toBe(5);
  });

  it('exports reclamations', async () => {
    const reclamations = [{ id: 1 }];
    mockPrisma.reclamation.findMany.mockResolvedValue(reclamations);
    mockPrisma.reclamation.count.mockResolvedValue(1);

    const request = new NextRequest('http://localhost/api/excel?modelname=Reclamation&offset=0&take=10');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toEqual(reclamations);
  });

  it('exports carterecharges', async () => {
    const cartes = [{ id: 1 }];
    mockPrisma.carterecharge.findMany.mockResolvedValue(cartes);
    mockPrisma.carterecharge.count.mockResolvedValue(1);

    const request = new NextRequest('http://localhost/api/excel?modelname=Carterecharge&offset=0&take=10');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toEqual(cartes);
  });

  it('returns empty data for missing params', async () => {
    const request = new NextRequest('http://localhost/api/excel');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toEqual([]);
    expect(data.count).toBe(0);
  });

  it('returns 500 on error', async () => {
    mockPrisma.user.findMany.mockRejectedValue(new Error('fail'));

    const request = new NextRequest('http://localhost/api/excel?modelname=User&offset=0&take=10');
    const response = await GET(request);

    expect(response.status).toBe(500);
  });
});

describe('POST /api/excel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('imports multiple users', async () => {
    mockPrisma.user.createMany.mockResolvedValue({ count: 2 });

    const request = new NextRequest('http://localhost/api/excel', {
      method: 'POST',
      body: JSON.stringify({ modelname: Prisma.ModelName.User, count: 2, data: [{ email: 'a@example.com' }] }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.user.createMany).toHaveBeenCalled();
  });

  it('imports multiple reclamations', async () => {
    mockPrisma.reclamation.createMany.mockResolvedValue({ count: 2 });

    const request = new NextRequest('http://localhost/api/excel', {
      method: 'POST',
      body: JSON.stringify({ modelname: Prisma.ModelName.Reclamation, count: 2, data: [{}, {}] }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.reclamation.createMany).toHaveBeenCalled();
  });

  it('imports multiple carterecharges', async () => {
    mockPrisma.carterecharge.createMany.mockResolvedValue({ count: 2 });

    const request = new NextRequest('http://localhost/api/excel', {
      method: 'POST',
      body: JSON.stringify({ modelname: Prisma.ModelName.Carterecharge, count: 2, data: [{}, {}] }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.carterecharge.createMany).toHaveBeenCalled();
  });

  it('returns 500 on error', async () => {
    mockPrisma.user.createMany.mockRejectedValue(new Error('fail'));

    const request = new NextRequest('http://localhost/api/excel', {
      method: 'POST',
      body: JSON.stringify({ modelname: Prisma.ModelName.User, count: 2, data: [] }),
    });
    const response = await POST(request);

    expect(response.status).toBe(500);
  });
});
