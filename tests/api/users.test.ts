import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET, POST } from '../../src/app/api/users/route';
import { NextRequest } from 'next/server';
import { mockPrisma } from '../setup';

describe('GET /api/users', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns paginated users with default offset and take', async () => {
    const users = [
      { id: 1, email: 'ali@example.com', nom: 'Ammari' },
      { id: 2, email: 'test@example.com', nom: 'Test' },
    ];
    mockPrisma.user.findMany.mockResolvedValue(users);
    mockPrisma.user.count.mockResolvedValue(10);

    const request = new NextRequest('http://localhost/api/users');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toEqual(users);
    expect(data.totalUsers).toBe(10);
    expect(data.newOffset).toBeNull();
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith({ skip: 0, take: 5 });
  });

  it('returns paginated users with custom offset and take', async () => {
    const users = [{ id: 3, email: 'custom@example.com' }];
    mockPrisma.user.findMany.mockResolvedValue(users);
    mockPrisma.user.count.mockResolvedValue(3);

    const request = new NextRequest('http://localhost/api/users?offset=10&take=2');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.newOffset).toBeNull();
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith({ skip: 10, take: 2 });
  });
});

describe('POST /api/users', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a single user', async () => {
    mockPrisma.user.create.mockResolvedValue({ id: 1 });

    const request = new NextRequest('http://localhost/api/users', {
      method: 'POST',
      body: JSON.stringify({ count: 1, data: { email: 'new@example.com', nom: 'New' } }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.user.create).toHaveBeenCalledWith({ data: { email: 'new@example.com', nom: 'New' } });
  });

  it('creates multiple users', async () => {
    mockPrisma.user.createMany.mockResolvedValue({ count: 2 });

    const request = new NextRequest('http://localhost/api/users', {
      method: 'POST',
      body: JSON.stringify({ count: 2, data: [{ email: 'a@example.com' }, { email: 'b@example.com' }] }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(mockPrisma.user.createMany).toHaveBeenCalledWith({
      data: [{ email: 'a@example.com' }, { email: 'b@example.com' }],
    });
  });

  it('returns 500 on error', async () => {
    mockPrisma.user.create.mockRejectedValue(new Error('DB error'));

    const request = new NextRequest('http://localhost/api/users', {
      method: 'POST',
      body: JSON.stringify({ count: 1, data: {} }),
    });
    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('Failed to create user(s)');
  });
});
