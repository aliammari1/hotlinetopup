import { describe, expect, it } from 'vitest';

import { buildOpenApiDocument } from '../src/lib/openapi';

describe('buildOpenApiDocument', () => {
  const doc = buildOpenApiDocument();

  it('produces a valid OpenAPI 3.0 document', () => {
    expect(doc.openapi).toBe('3.0.0');
    expect(doc.info.title).toBe('HotlineTopUp Internal API');
  });

  it('documents all 5 route handlers', () => {
    const paths = Object.keys(doc.paths ?? {});
    expect(paths).toContain('/api/users');
    expect(paths).toContain('/api/reclamations');
    expect(paths).toContain('/api/cartederecharge');
    expect(paths).toContain('/api/chart');
    expect(paths).toContain('/api/excel');
  });

  it('registers the core schemas as components', () => {
    const schemas = doc.components?.schemas ?? {};
    expect(schemas).toHaveProperty('User');
    expect(schemas).toHaveProperty('Reclamation');
    expect(schemas).toHaveProperty('Carterecharge');
    expect(schemas).toHaveProperty('ResultatRechargeEnum');
  });
});
