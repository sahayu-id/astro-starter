import { z } from 'astro/zod';

export const pageSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  draft: z.boolean().default(false),
});
