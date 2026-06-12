import { describe, it, expect } from 'vitest';
import { middleware } from '../src/middleware';
import { NextRequest, NextResponse } from 'next/server';

describe('middleware', () => {
  it('allows GET requests without origin check', async () => {
    const request = new NextRequest('http://localhost/dashboard', { method: 'GET' });
    const response = await middleware(request);
    expect(response.status).toBe(200);
    expect(response).toBeInstanceOf(NextResponse);
  });

  it('blocks POST requests with mismatched origin', async () => {
    const request = new NextRequest('http://localhost/dashboard', {
      method: 'POST',
      headers: { Origin: 'https://evil.com', Host: 'localhost' },
    });
    const response = await middleware(request);
    expect(response.status).toBe(403);
  });

  it('allows POST requests with matching origin', async () => {
    const request = new NextRequest('http://localhost/dashboard', {
      method: 'POST',
      headers: { Origin: 'http://localhost', Host: 'localhost' },
    });
    const response = await middleware(request);
    expect(response.status).toBe(200);
  });

  it('blocks POST requests without origin header', async () => {
    const request = new NextRequest('http://localhost/dashboard', {
      method: 'POST',
      headers: { Host: 'localhost' },
    });
    const response = await middleware(request);
    expect(response.status).toBe(403);
  });
});
