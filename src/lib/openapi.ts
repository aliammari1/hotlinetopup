import {
  extendZodWithOpenApi,
  OpenApiGeneratorV3,
  OpenAPIRegistry,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

import {
  carteRechargeSchema,
  reclamationSchema,
  resultatRechargeEnum,
  userSchema,
} from '@/lib/zod';

extendZodWithOpenApi(z);

/**
 * Builds the OpenAPI document for the 5 internal back-office route handlers,
 * reusing the same Zod schemas the handlers validate against. This is a small
 * internal API, so a single generated spec + reference page (`/api-docs`) is the
 * right weight — not a full docs platform.
 */
export function buildOpenApiDocument() {
  const registry = new OpenAPIRegistry();

  const User = registry.register('User', userSchema.openapi('User'));
  const Reclamation = registry.register(
    'Reclamation',
    reclamationSchema.openapi('Reclamation'),
  );
  const Carterecharge = registry.register(
    'Carterecharge',
    carteRechargeSchema.openapi('Carterecharge'),
  );

  const paginationQuery = z.object({
    offset: z.string().optional().openapi({ description: 'Pagination offset' }),
    take: z.string().optional().openapi({ description: 'Page size' }),
  });

  // GET/POST /api/users
  registry.registerPath({
    method: 'get',
    path: '/api/users',
    summary: 'List users (paginated)',
    tags: ['Users'],
    request: { query: paginationQuery },
    responses: {
      200: {
        description: 'Paginated users',
        content: {
          'application/json': {
            schema: z.object({
              data: z.array(User),
              newOffset: z.number().nullable(),
              totalUsers: z.number(),
            }),
          },
        },
      },
    },
  });
  registry.registerPath({
    method: 'post',
    path: '/api/users',
    summary: 'Create one or many users',
    tags: ['Users'],
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              count: z.number(),
              data: z.union([User, z.array(User)]),
            }),
          },
        },
      },
    },
    responses: {
      200: { description: 'OK' },
      500: { description: 'Failed to create user(s)' },
    },
  });

  // GET/POST /api/reclamations
  registry.registerPath({
    method: 'get',
    path: '/api/reclamations',
    summary: 'Search reclamations by voucher serial',
    tags: ['Reclamations'],
    request: {
      query: z.object({
        search: z.string().optional().openapi({ description: 'numero_serie' }),
        offset: z.string().optional(),
      }),
    },
    responses: {
      200: {
        description: 'Matching reclamations',
        content: {
          'application/json': {
            schema: z.object({
              reclamations: z.array(Reclamation),
              newOffset: z.number().nullable(),
              totalReclamations: z.number(),
            }),
          },
        },
      },
    },
  });
  registry.registerPath({
    method: 'post',
    path: '/api/reclamations',
    summary: 'Create one or many reclamations',
    tags: ['Reclamations'],
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              count: z.number(),
              data: z.union([Reclamation, z.array(Reclamation)]),
            }),
          },
        },
      },
    },
    responses: {
      200: { description: 'OK' },
      500: { description: 'Failed to create reclamation(s)' },
    },
  });

  // GET /api/cartederecharge
  registry.registerPath({
    method: 'get',
    path: '/api/cartederecharge',
    summary: 'Get a recharge card by serial, or list (paginated)',
    tags: ['Cartederecharge'],
    request: {
      query: z.object({
        id: z.string().optional().openapi({ description: 'numero_serie' }),
        offset: z.string().optional(),
        take: z.string().optional(),
      }),
    },
    responses: {
      200: {
        description: 'A card or a paginated list',
        content: { 'application/json': { schema: Carterecharge } },
      },
      400: { description: 'Invalid id' },
    },
  });

  // GET /api/chart
  registry.registerPath({
    method: 'get',
    path: '/api/chart',
    summary: 'Aggregated reclamation analytics for charts',
    tags: ['Analytics'],
    request: {
      query: z.object({
        charttype: z.enum(['day', 'week']).openapi({ description: 'Chart bucket' }),
      }),
    },
    responses: {
      200: {
        description: 'Daily data',
        content: {
          'application/json': {
            schema: z.object({ data: z.array(Reclamation) }),
          },
        },
      },
      404: { description: 'No data for this chart type' },
    },
  });

  // GET/POST /api/excel
  registry.registerPath({
    method: 'get',
    path: '/api/excel',
    summary: 'Export a model (User | Reclamation | Carterecharge) for Excel',
    tags: ['Excel'],
    request: {
      query: z.object({
        modelname: z.enum(['User', 'Reclamation', 'Carterecharge']),
        offset: z.string(),
        take: z.string(),
      }),
    },
    responses: {
      200: {
        description: 'Exported rows + count',
        content: {
          'application/json': {
            schema: z.object({ data: z.array(z.any()), count: z.number() }),
          },
        },
      },
      500: { description: 'Internal Server Error' },
    },
  });
  registry.registerPath({
    method: 'post',
    path: '/api/excel',
    summary: 'Bulk import rows for a model from an Excel upload',
    tags: ['Excel'],
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              modelname: z.enum(['User', 'Reclamation', 'Carterecharge']),
              count: z.number(),
              data: z.array(z.any()),
            }),
          },
        },
      },
    },
    responses: {
      200: { description: 'OK' },
      500: { description: 'Internal Server Error' },
    },
  });

  // Surface the enum in components for reference.
  registry.register(
    'ResultatRechargeEnum',
    resultatRechargeEnum.openapi('ResultatRechargeEnum'),
  );

  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      title: 'HotlineTopUp Internal API',
      version: '0.1.0',
      description:
        'Internal back-office API for prepaid recharge-card management and claims (réclamations). Not a public API.',
    },
    servers: [{ url: '/', description: 'Same-origin' }],
  });
}
