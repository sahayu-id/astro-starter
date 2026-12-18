import { expect, test } from 'vitest';
import { blogSchema } from '../src/content/blog/schema';

const sample = {
  title: 'A useful post',
  description: 'An example description.',
  pubDate: '2026-01-12',
};

test('validates published and draft posts and defaults omitted draft to false', () => {
  const published = blogSchema.parse(sample);
  expect(published.draft).toBe(false);
  expect(published.pubDate.toISOString()).toBe('2026-01-12T00:00:00.000Z');
  expect(blogSchema.parse({ ...sample, draft: true }).draft).toBe(true);
});

test('validates optional attribution, dates, and local cover metadata', () => {
  const coverImage = {
    src: '/images/local.png',
    alt: 'An illustrated cover',
    width: 1200,
    height: 630,
  };
  const result = blogSchema.parse({
    ...sample,
    updatedDate: '2026-01-13',
    author: ' Starter author ',
    coverImage,
  });
  expect(result.coverImage).toEqual(coverImage);
  expect(result.author).toBe('Starter author');
  expect(result.updatedDate?.toISOString()).toBe('2026-01-13T00:00:00.000Z');
});

test.each([
  { title: undefined },
  { description: undefined },
  { title: ' ' },
  { pubDate: 'not-a-date' },
  { pubDate: '2026-02-31' },
  { pubDate: undefined },
  { updatedDate: '2026-01-11' },
  { draft: 'false' },
  {
    coverImage: { src: '//other.example/a.png', alt: 'A', width: 1, height: 1 },
  },
  { coverImage: { src: '/cover.png', width: 1, height: 1 } },
  { coverImage: { src: '/cover.png', alt: 'A', width: 0, height: 1 } },
])('rejects invalid blog frontmatter %j', (changes) => {
  expect(blogSchema.safeParse({ ...sample, ...changes }).success).toBe(false);
});
