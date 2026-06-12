import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '../../src/app/api/cartederecharge/route';
import { NextRequest } from 'next/server';
import { mockPrisma } from '../setup';

describe('GET /api/cartederecharge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns a single carte by numero_serie', async () => {
    const carte = { id: 1, numero_serie: '12345', code_recharge: 'ABC' };
    mockPrisma.carterecharge.findUnique.mockResolvedValue(carte);

    const request = new NextRequest('http://localhost/api/cartederecharge?id=12345');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual(carte);
    expect(mockPrisma.carterecharge.findUnique).toHaveBeenCalledWith({
      where: { numero_serie: '12345' },
    });
  });

  it('returns paginated cartes with offset and take', async () => {
    const cartes = [{ id: 1 }, { id: 2 }];
    mockPrisma.carterecharge.findMany.mockResolvedValue(cartes);
    mockPrisma.carterecharge.count.mockResolvedValue(10);

    const request = new NextRequest('http://localhost/api/cartederecharge?offset=0&take=2');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toEqual(cartes);
    expect(data.newOffset).toBe(2);
    expect(data.totalCartesDeRecharges).toBe(10);
  });

  it('returns 400 for invalid parameters', async () => {
    const request = new NextRequest('http://localhost/api/cartederecharge');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid id');
  });
});
