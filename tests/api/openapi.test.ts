import { describe, expect, it } from 'vitest';

import { GET } from '../../src/app/api/openapi/route';

describe('GET /api/openapi', () => {
  it('serves the OpenAPI document', async () => {
    const response = GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.openapi).toBe('3.0.0');
    expect(Object.keys(data.paths)).toContain('/api/users');
  });
});
