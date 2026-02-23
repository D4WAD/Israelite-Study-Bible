import { z } from 'zod';
import { books, verses, strongs, dictionary, type VerseWithBook } from './schema';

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
  books: {
    list: {
      method: 'GET' as const,
      path: '/api/books' as const,
      responses: {
        200: z.array(z.custom<typeof books.$inferSelect>()),
      },
    }
  },
  verses: {
    list: {
      method: 'GET' as const,
      path: '/api/books/:bookId/chapters/:chapter' as const,
      responses: {
        200: z.array(z.custom<typeof verses.$inferSelect>()),
      },
    },
    search: {
      method: 'GET' as const,
      path: '/api/verses/search' as const,
      input: z.object({
        query: z.string()
      }).optional(),
      responses: {
        200: z.array(z.custom<VerseWithBook>()),
      }
    }
  },
  strongs: {
    get: {
      method: 'GET' as const,
      path: '/api/strongs/:strongsNumber' as const,
      responses: {
        200: z.custom<typeof strongs.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    search: {
      method: 'GET' as const,
      path: '/api/strongs' as const,
      input: z.object({
        query: z.string()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof strongs.$inferSelect>()),
      }
    }
  },
  dictionary: {
    get: {
      method: 'GET' as const,
      path: '/api/dictionary/:word' as const,
      responses: {
        200: z.custom<typeof dictionary.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    search: {
      method: 'GET' as const,
      path: '/api/dictionary' as const,
      input: z.object({
        query: z.string()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof dictionary.$inferSelect>()),
      }
    }
  }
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
