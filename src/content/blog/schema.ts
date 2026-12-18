import { z } from 'astro/zod';

const date = z.union([
  z.iso.date().transform((value) => new Date(`${value}T00:00:00Z`)),
  z.date(),
]);

export const blogSchema = z
  .object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    pubDate: date,
    draft: z.boolean().default(false),
    updatedDate: date.optional(),
    author: z.string().trim().min(1).optional(),
    coverImage: z
      .object({
        src: z.custom<`/${string}`>(
          (value) =>
            typeof value === 'string' &&
            /^\/(?!\/)[^\s?#\\]+\.(?:png|jpe?g|webp|avif|gif)$/.test(value) &&
            !value
              .split('/')
              .some((segment) => /^(?:\.|%2e){1,2}$/i.test(segment)),
          'Use a root-relative image path under public/.',
        ),
        alt: z.string().trim().min(1),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
      })
      .optional(),
  })
  .refine(
    ({ pubDate, updatedDate }) => !updatedDate || updatedDate >= pubDate,
    {
      path: ['updatedDate'],
      message: 'The updated date must be on or after the publication date.',
    },
  );
