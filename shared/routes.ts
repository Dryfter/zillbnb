import { z } from 'zod';
import { insertPropertySchema, properties, zillowSearchResultSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  properties: {
    list: {
      method: 'GET' as const,
      path: '/api/properties' as const,
      responses: {
        200: z.array(z.custom<typeof properties.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/properties/:id' as const,
      responses: {
        200: z.custom<typeof properties.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/properties' as const,
      input: insertPropertySchema,
      responses: {
        201: z.custom<typeof properties.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/properties/:id' as const,
      input: insertPropertySchema.partial(),
      responses: {
        200: z.custom<typeof properties.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/properties/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    analyze: {
      method: 'POST' as const,
      path: '/api/properties/:id/analyze' as const,
      responses: {
        200: z.custom<typeof properties.$inferSelect>(),
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
    reanalyzeAll: {
      method: 'POST' as const,
      path: '/api/properties/reanalyze-all' as const,
      responses: {
        200: z.object({ analyzed: z.number(), failed: z.number() }),
        500: errorSchemas.internal,
      },
    },
  },
  sync: {
    run: {
      method: 'POST' as const,
      path: '/api/sync' as const,
      responses: {
        200: z.object({
          imported: z.number(),
          analyzed: z.number(),
          total: z.number(),
          message: z.string(),
        }),
        500: errorSchemas.internal,
      },
    },
    status: {
      method: 'GET' as const,
      path: '/api/sync/status' as const,
      responses: {
        200: z.object({
          syncing: z.boolean(),
          lastSync: z.string().nullable(),
          progress: z.string().nullable(),
        }),
      },
    },
  },
  quickAnalyze: {
    method: 'POST' as const,
    path: '/api/quick-analyze' as const,
    input: z.object({
      address: z.string(),
      city: z.string(),
      state: z.string().default("VT"),
      zip: z.string().default("05701"),
      listingPrice: z.number(),
      bedrooms: z.number(),
      bathrooms: z.number().optional(),
      lotSizeSqft: z.number().nullable().optional(),
      lat: z.number().nullable().optional(),
      lng: z.number().nullable().optional(),
    }),
    responses: {
      200: z.object({
        annualRevenue: z.number(),
        averageDailyRate: z.number(),
        occupancyRate: z.number(),
        propertyMgmtFees: z.number(),
        cleaningFees: z.number(),
        wifiBill: z.number(),
        utilitiesBill: z.number(),
        lawnDriveway: z.number(),
        propertyTaxes: z.number(),
        insuranceBill: z.number(),
        totalVariableCosts: z.number(),
        totalFixedCosts: z.number(),
        noiPreFinancing: z.number(),
        annualMortgage: z.number(),
        downPayment: z.number(),
        noiPostFinancing: z.number(),
        cashOnCashReturn: z.number(),
        mortgageRate: z.number(),
        loanAmount: z.number(),
        listingPrice: z.number(),
        vacationMarket: z.object({
          modifier: z.number(),
          nearestAttraction: z.string().nullable(),
          isVacationMarket: z.boolean(),
        }),
        imageUrl: z.string().nullable(),
        listingUrl: z.string().nullable(),
      }),
      400: errorSchemas.validation,
      500: errorSchemas.internal,
    },
  },
  zillow: {
    search: {
      method: 'GET' as const,
      path: '/api/zillow/search' as const,
      input: z.object({
        location: z.string(),
        page: z.coerce.number().optional(),
      }),
      responses: {
        200: z.object({
          results: z.array(zillowSearchResultSchema),
          totalResults: z.number(),
          totalPages: z.number(),
        }),
        500: errorSchemas.internal,
      },
    },
    import: {
      method: 'POST' as const,
      path: '/api/zillow/import' as const,
      input: zillowSearchResultSchema,
      responses: {
        201: z.custom<typeof properties.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type PropertyInput = z.infer<typeof api.properties.create.input>;
export type PropertyResponse = z.infer<typeof api.properties.create.responses[201]>;
export type PropertiesListResponse = z.infer<typeof api.properties.list.responses[200]>;
