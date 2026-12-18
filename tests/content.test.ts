import { expect, test } from 'vitest';
import { pageSchema } from '../src/content/page-schema';

test('validates generic content and defaults omitted draft status to false', () => {
  const result = pageSchema.parse({
    title: ' Example ',
    description: ' Example copy. ',
  });
  expect(result).toEqual({
    title: 'Example',
    description: 'Example copy.',
    draft: false,
  });
  expect(pageSchema.parse({ ...result, draft: true }).draft).toBe(true);
});

test.each([
  { description: 'Missing title' },
  { title: 'Missing description' },
  { title: ' ', description: 'Blank title' },
  { title: 'Valid title', description: ' ', draft: false },
  { title: 'Valid title', description: 'Valid description', draft: 'true' },
])('rejects invalid frontmatter %j', (frontmatter) => {
  expect(pageSchema.safeParse(frontmatter).success).toBe(false);
});
