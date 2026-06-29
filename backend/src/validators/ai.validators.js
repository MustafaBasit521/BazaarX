import { z } from 'zod';

export const aiGenerateSchema = z.object({
  body: z.object({
    type: z.enum(['description', 'caption', 'hashtags', 'reply', 'insight']),
    prompt: z.string().min(3).max(2000),
    tone: z.string().max(80).optional(),
    productName: z.string().max(120).optional()
  })
});
