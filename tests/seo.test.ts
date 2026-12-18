import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import { siteConfig } from '../src/config/site';
import BaseLayout from '../src/layouts/BaseLayout.astro';
import {
  absoluteSiteUrl,
  normalizeSiteUrl,
  resolvePageMetadata,
} from '../src/utils/seo';

const site = new URL('https://production.example/');
const noImage = () => false;

test.each(['https://production.example', 'https://production.example/'])(
  'normalizes %s to its origin',
  (value) => {
    expect(normalizeSiteUrl(value)).toBe(site.origin);
  },
);

test('treats null as unconfigured', () => {
  expect(normalizeSiteUrl(null)).toBeUndefined();
});

test.each([
  '',
  'production.example',
  'https:/production.example',
  'https://production.example/path',
  'https://production.example/?x=1',
  'https://production.example/#hash',
  'ftp://production.example',
  'https://person@production.example',
  'https://production.example\\private',
  'https://two words.example',
])('rejects invalid production origin %s', (value) => {
  expect(() => normalizeSiteUrl(value)).toThrow('siteConfig.url');
});

test.each([
  ['/', '/'],
  ['/about/', '/about/'],
  ['/starter/', '/starter/'],
  ['/starter//nested/page/?x=1#section', '/starter/nested/page/'],
])('uses only the normalized deployed path for %s', (path, expected) => {
  expect(absoluteSiteUrl(site, path)).toBe(site.origin + expected);
});

test('uses page defaults and omits URLs without a site', () => {
  const result = resolvePageMetadata(
    { title: ' ', description: '\n', openGraph: { image: '/preview.png' } },
    { pathname: '/', base: '/' },
    () => true,
  );
  const { name: title, description } = siteConfig;
  expect(result.canonical).toBeUndefined();
  expect(result.openGraph).toEqual({
    title,
    description,
    type: 'website',
    image: undefined,
  });
  expect(result.twitter).toEqual({
    title,
    description,
    card: 'summary',
    image: undefined,
  });
});

test('resolves explicit social metadata and local images under the base', () => {
  const result = resolvePageMetadata(
    {
      title: 'Page',
      description: 'Page description',
      canonical: '/preferred/',
      openGraph: {
        title: 'Social title',
        description: 'Social description',
        image: '/preview.png',
        type: 'article',
      },
      twitter: {
        title: 'Twitter title',
        description: 'Twitter description',
        image: '/twitter.png',
        card: 'summary',
      },
    },
    { site, pathname: '/starter/page/', base: '/starter/' },
    (path) => ['/preview.png', '/twitter.png'].includes(path),
  );
  expect(result.canonical).toBe(site.origin + '/starter/preferred/');
  expect(result.openGraph).toEqual({
    title: 'Social title',
    description: 'Social description',
    type: 'article',
    image: site.origin + '/starter/preview.png',
  });
  expect(result.twitter).toEqual({
    title: 'Twitter title',
    description: 'Twitter description',
    card: 'summary',
    image: site.origin + '/starter/twitter.png',
  });
});

test('omits unsafe or nonexistent images and preserves metadata fallbacks', () => {
  const result = resolvePageMetadata(
    {
      title: 'Page',
      description: 'Description',
      openGraph: { title: ' ', image: '//outside.example/image.png' },
      twitter: { image: '/missing.png' },
    },
    { site, pathname: '/starter/page/', base: '/starter/' },
    noImage,
  );
  expect(result.openGraph.title).toBe(result.title);
  expect(result.openGraph.image).toBeUndefined();
  expect(result.twitter.description).toBe('Description');
  expect(result.twitter.image).toBeUndefined();
});

test('adds noindex and omits the canonical on 404', () => {
  const result = resolvePageMetadata(
    { robots: 'noindex, nofollow' },
    { site, pathname: '/starter/404.html', base: '/starter/' },
    noImage,
  );
  expect(result.robots).toBe('noindex, nofollow');
  expect(result.canonical).toBeUndefined();
});

test('escapes page and social text at rendering', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(BaseLayout, {
    props: {
      title: 'A & B',
      description: '"A < B"',
      openGraph: { title: '<special>' },
    },
  });
  expect(html).toMatch(/<title>A &amp; B \| [^<]+<\/title>/);
  expect(html).toMatch(
    /name="description" content="(?:&quot;|&#34;)A (?:<|&lt;|&#60;) B(?:&quot;|&#34;)"/,
  );
  expect(html).toMatch(
    /property="og:title" content="(?:<|&lt;|&#60;)special(?:&gt;|>|&#62;)"/,
  );
  expect(html).not.toContain('content=""');
});
