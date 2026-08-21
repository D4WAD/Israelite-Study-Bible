import { z } from 'zod';
import { books, verses, strongs, dictionary, crudens, highlights, notes, type VerseSearchPage, type VerseWithBook, type BookWithChapterCount, type Highlight, type Note, type ChapterStrongsResponse, type StrongsUsageResponse } from './schema';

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
        200: z.array(z.custom<BookWithChapterCount>()),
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
        query: z.string(),
        offset: z.coerce.number().int().nonnegative().optional(),
        limit: z.coerce.number().int().positive().max(100).optional(),
      }).optional(),
      responses: {
        200: z.custom<VerseSearchPage>(),
      }
    }
  },
  strongs: {
    chapter: {
      method: 'GET' as const,
      path: '/api/strongs/chapter' as const,
      input: z.object({
        bookId: z.coerce.number().int().positive(),
        chapter: z.coerce.number().int().positive(),
      }),
      responses: {
        200: z.custom<ChapterStrongsResponse>(),
      },
    },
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
    },
    verses: {
      method: 'GET' as const,
      path: '/api/strongs/:strongsNumber/verses' as const,
      responses: {
        200: z.array(z.custom<VerseWithBook>()),
      }
    },
    usage: {
      method: 'GET' as const,
      path: '/api/strongs/:strongsNumber/usage' as const,
      responses: {
        200: z.custom<StrongsUsageResponse>(),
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
  },
  highlights: {
    list: {
      method: 'GET' as const,
      path: '/api/highlights/:bookId/:chapter' as const,
      responses: {
        200: z.array(z.custom<Highlight>()),
      }
    },
    set: {
      method: 'POST' as const,
      path: '/api/highlights' as const,
      responses: {
        200: z.custom<Highlight>(),
      }
    },
    remove: {
      method: 'DELETE' as const,
      path: '/api/highlights/:bookId/:chapter/:verse' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
      }
    }
  },
  notes: {
    list: {
      method: 'GET' as const,
      path: '/api/notes/:bookId/:chapter' as const,
      responses: {
        200: z.array(z.custom<Note>()),
      }
    },
    all: {
      method: 'GET' as const,
      path: '/api/notes' as const,
      responses: {
        200: z.array(z.custom<Note & { bookName: string }>()),
      }
    },
    add: {
      method: 'POST' as const,
      path: '/api/notes' as const,
      responses: {
        200: z.custom<Note>(),
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/notes/:id' as const,
      responses: {
        200: z.custom<Note>(),
      }
    },
    remove: {
      method: 'DELETE' as const,
      path: '/api/notes/:id' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
      }
    }
  },
  crudens: {
    get: {
      method: 'GET' as const,
      path: '/api/crudens/:word' as const,
      responses: {
        200: z.custom<typeof crudens.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    search: {
      method: 'GET' as const,
      path: '/api/crudens' as const,
      input: z.object({
        query: z.string()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof crudens.$inferSelect>()),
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
