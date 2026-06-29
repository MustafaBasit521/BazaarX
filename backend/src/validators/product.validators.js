import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    description: z.string().max(3000).optional(),
    price: z.number().nonnegative(),
    compareAtPrice: z.number().nonnegative().optional(),
    images: z.array(z.string().url()).default([]),
    stock: z.number().int().nonnegative().default(0),
    lowStockThreshold: z.number().int().nonnegative().default(5),
    category: z.string().min(2).max(80),
    status: z.enum(['draft', 'active', 'inactive']).default('active')
  })
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: createProductSchema.shape.body.partial()
});

export const productIdSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});
