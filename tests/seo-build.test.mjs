import { Buffer } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import {
  closeSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { expect, test } from 'vitest';

const workspace = fileURLToPath(new URL('../', import.meta.url));
const temporaryRoot = join(workspace, '.astro');
const origin = 'https://production.example';
const publicPages = {
  'index.html': '',
  'about/index.html': 'about/',
  'example/index.html': 'example/',
};
const blogListing = {
  'blog/index.html': 'blog/',
};
const publishedBlogPages = {
  'blog/getting-started/index.html': 'blog/getting-started/',
  'blog/guides/newer-post/index.html': 'blog/guides/newer-post/',
};
const unlistedFixtures = ['unlisted', 'private/note', 'drafts/note'];
const excluded = [
  '404.html',
  ...unlistedFixtures.map((page) => `${page}/index.html`),
  'noindex-note/index.html',
];

function buildFixture({
  url,
  base,
  withImage = false,
  invalidContent = false,
  emptyBlog = false,
  disableSearch = false,
  removeBlog = false,
  removeSearch = false,
}) {
  mkdirSync(temporaryRoot, { recursive: true });
  const project = mkdtempSync(join(temporaryRoot, 'seo-fixture-'));
  const read = (file) => readFileSync(join(project, 'dist', file), 'utf8');
  const exists = (file) => existsSync(join(project, 'dist', file));

  try {
    for (const file of [
      'src',
      'astro.config.ts',
      'package.json',
      'tsconfig.json',
    ]) {
      cpSync(join(workspace, file), join(project, file), { recursive: true });
    }
    symlinkSync(
      join(workspace, 'node_modules'),
      join(project, 'node_modules'),
      'junction',
    );
    const settings = join(project, 'src/config/site.ts');
    let configuration = readFileSync(settings, 'utf8');
    if (disableSearch || removeSearch) {
      configuration = configuration.replace(
        'export const searchEnabled = true;',
        'export const searchEnabled = false;',
      );
    }
    if (removeBlog) {
      configuration = configuration
        .replace(/^ {2}blog:.*\n/m, '')
        .replace(/^ {4}\{ label: 'Blog',.*\n/m, '');
      const collections = join(project, 'src/content.config.ts');
      writeFileSync(
        collections,
        readFileSync(collections, 'utf8')
          .replace(/^import \{ blogSchema \}.*\n/m, '')
          .replace(/^ {2}blog: defineCollection\(\{[\s\S]*?^ {2}\}\),\n/m, ''),
      );
      for (const dir of ['pages', 'components', 'content']) {
        rmSync(join(project, 'src', dir, 'blog'), { recursive: true });
      }
    }
    if (removeSearch) {
      for (const path of [
        'pages/search.astro',
        'components/search',
        'integrations/pagefind.mjs',
      ]) {
        rmSync(join(project, 'src', path), { recursive: true });
      }
      const astroConfig = join(project, 'astro.config.ts');
      writeFileSync(
        astroConfig,
        readFileSync(astroConfig, 'utf8')
          .replace(/^import \{ pagefindIndex \}.*\n/m, '')
          .replace(/^ {4}\.\.\.\(searchEnabled .*\n/m, '')
          .replace('searchEnabled, siteConfig', 'siteConfig'),
      );
    }
    writeFileSync(
      settings,
      `${configuration}\nObject.assign(siteConfig, ${JSON.stringify({
        url,
        socialImage: withImage ? '/preview.png' : null,
      })}, { unlistedPaths: [...siteConfig.unlistedPaths, '/unlisted/'] });\n`,
    );

    for (const page of unlistedFixtures) {
      const destination = join(project, 'src/pages', `${page}.astro`);
      mkdirSync(dirname(destination), { recursive: true });
      const relative = page.includes('/') ? '../../' : '../';
      writeFileSync(
        destination,
        `---\nimport BaseLayout from '${relative}layouts/BaseLayout.astro';\n---\n<BaseLayout title="Fixture" openGraph={{ image: '/missing.png' }}>Fixture</BaseLayout>\n`,
      );
    }
    writeFileSync(
      join(project, 'src/pages/noindex-note.astro'),
      `---\nimport MainLayout from '../layouts/MainLayout.astro';\n---\n<MainLayout title="Noindex fixture" robots="noindex, follow"><h1>Noindex fixture</h1></MainLayout>\n`,
    );
    if (withImage) {
      const publicDir = join(project, 'public');
      mkdirSync(publicDir);
      const image = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nAAAAABJRU5ErkJggg==',
        'base64',
      );
      writeFileSync(join(publicDir, 'preview.png'), image);
      writeFileSync(join(publicDir, 'cover.png'), image);
    }
    const blogDir = join(project, 'src/content/blog');
    if (!removeBlog && emptyBlog) {
      rmSync(join(blogDir, 'getting-started.md'));
    } else if (!removeBlog) {
      mkdirSync(join(blogDir, 'guides'), { recursive: true });
      const cover = withImage
        ? '\ncoverImage:\n  src: /cover.png\n  alt: Example cover\n  width: 640\n  height: 360'
        : '';
      writeFileSync(
        join(blogDir, 'guides/newer-post.md'),
        `---\ntitle: A newer blog post\ndescription: A second published fixture for sorting and nested routes.\npubDate: '2026-02-20'${cover}\n---\n\n## Fixture body\n`,
      );
    }
    if (invalidContent) {
      writeFileSync(
        join(project, 'src/content/pages/bad-entry.md'),
        '---\ntitle: Invalid fixture\n---\nMissing description.\n',
      );
    }

    const logPath = join(project, 'build.log');
    const fd = openSync(logPath, 'w');
    let build;
    try {
      build = spawnSync(
        process.execPath,
        [
          join(workspace, 'node_modules/astro/bin/astro.mjs'),
          'build',
          '--base',
          base,
        ],
        {
          cwd: project,
          env: {
            ...process.env,
            NODE_ENV: 'production',
            ASTRO_TELEMETRY_DISABLED: '1',
          },
          stdio: ['ignore', fd, fd],
          timeout: 25_000,
        },
      );
    } finally {
      closeSync(fd);
    }
    const log = readFileSync(logPath, 'utf8');
    if (build.error) throw build.error;
    if (build.status !== 0) throw new Error(log);

    const fragments = exists('pagefind/pagefind-entry.json')
      ? readdirSync(join(project, 'dist/pagefind/fragment')).map((name) =>
          JSON.parse(
            gunzipSync(
              readFileSync(join(project, 'dist/pagefind/fragment', name)),
            )
              .toString()
              .slice('pagefind_dcd'.length),
          ),
        )
      : [];
    return {
      log,
      fragments,
      searchBundle: exists('pagefind/pagefind.js'),
      search: exists('search/index.html')
        ? read('search/index.html')
        : undefined,
      blogGenerated: exists('blog/index.html'),
      pages: Object.fromEntries(
        [
          ...Object.keys(publicPages),
          ...Object.keys(removeBlog ? {} : blogListing),
          ...Object.keys(removeBlog || emptyBlog ? {} : publishedBlogPages),
          ...excluded,
        ].map((file) => [file, read(file)]),
      ),
      robots: read('robots.txt'),
      sitemapIndex: exists('sitemap-index.xml')
        ? read('sitemap-index.xml')
        : undefined,
      sitemap: exists('sitemap-0.xml') ? read('sitemap-0.xml') : undefined,
      imageExists: exists('preview.png'),
      draftGenerated: exists('blog/draft-notes/index.html'),
      draftStillInSource: existsSync(join(blogDir, 'draft-notes.md')),
      publishedSampleGenerated: exists('blog/getting-started/index.html'),
    };
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

test.each([
  { base: '/', url: origin },
  { base: '/starter/', url: `${origin}/`, withImage: true },
])(
  'builds canonical and crawler artifacts under $base',
  (options) => {
    const {
      pages,
      robots,
      sitemapIndex,
      sitemap,
      imageExists,
      draftGenerated,
      draftStillInSource,
      fragments,
      searchBundle,
      search,
    } = buildFixture(options);
    const deployment = `${origin}${options.base}`;
    const indexed = { ...publicPages, ...blogListing, ...publishedBlogPages };
    for (const [file, suffix] of Object.entries(indexed)) {
      const pageUrl = deployment + suffix;
      expect(pages[file]).toContain(`<link rel="canonical" href="${pageUrl}"`);
      expect(pages[file]).toContain(`property="og:url" content="${pageUrl}"`);
      expect(pages[file].match(/rel="canonical"/g)).toHaveLength(1);
    }
    for (const file of excluded) {
      expect(pages[file]).not.toContain('rel="canonical"');
      expect(pages[file]).toContain('name="robots" content="noindex');
    }
    expect(robots).toContain('User-agent: *\nAllow: /\n');
    expect(robots).toContain(`Sitemap: ${deployment}sitemap-index.xml`);
    expect(sitemapIndex).toContain(`<loc>${deployment}sitemap-0.xml</loc>`);
    const urls = [...(sitemap ?? '').matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => match[1])
      .sort();
    expect(urls).toEqual(
      Object.values(indexed)
        .map((suffix) => deployment + suffix)
        .sort(),
    );
    expect(pages['index.html']).toContain(`href="${options.base}about/"`);
    expect(pages['index.html']).toContain(`href="${options.base}example/"`);
    expect(pages['index.html']).toContain(`href="${options.base}blog/"`);
    expect(pages['index.html']).toContain(`href="${options.base}search/"`);
    expect(searchBundle).toBe(true);
    expect(search).toContain(`data-bundle="${options.base}pagefind/"`);
    expect(search).toContain('role="status"');
    expect(search).toContain('<label for="search-query"');
    expect(search).toContain('name="robots" content="noindex, follow"');
    expect(search).not.toContain('rel="canonical"');
    expect(fragments.map((fragment) => fragment.url).sort()).toEqual([
      '/',
      '/about/',
      '/blog/getting-started/',
      '/blog/guides/newer-post/',
      '/example/',
    ]);
    expect(
      fragments.find((fragment) => fragment.url === '/blog/getting-started/')
        .content,
    ).toContain('Decide what visitors need first');

    const listing = pages['blog/index.html'];
    const post = pages['blog/getting-started/index.html'];
    const newer = pages['blog/guides/newer-post/index.html'];
    expect(listing).toMatch(
      /A newer blog post[\s\S]*Getting started with a small website/,
    );
    expect(listing).toContain(`href="${options.base}blog/guides/newer-post/"`);
    expect(listing).toContain(`href="${options.base}blog/getting-started/"`);
    expect(listing).toContain('datetime="2026-01-12"');
    expect(listing).not.toMatch(/draft-notes|Draft notes for a future post/);
    expect(draftGenerated).toBe(false);
    expect(draftStillInSource).toBe(true);
    expect(listing).toContain('property="og:type" content="website"');
    expect(post).toContain('property="og:type" content="article"');
    expect(post).toContain('datetime="2026-01-15"');
    expect(post).toContain('By Astro Starter');
    expect(post).toContain(
      'Three decisions that make it easier to plan the first version of a website.',
    );
    for (const element of [
      '<h2',
      '<h3',
      '<blockquote',
      '<ul',
      '<ol',
      '<pre',
      '<code',
      'href="#write-a-small-outline"',
    ]) {
      expect(post).toContain(element);
    }
    expect(post).toMatch(
      new RegExp(
        `<a\\b[^>]*href="${options.base}blog/"[^>]*>\\s*Back to the blog\\s*</a>`,
      ),
    );
    expect(newer).not.toMatch(/datetime="2026-01-15"|By Astro Starter/);
    const scripts = (html) => html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g);
    expect(scripts(listing)).toEqual(scripts(pages['index.html']));
    expect(scripts(post)).toEqual(scripts(pages['index.html']));
    const titles = Object.keys(indexed).map(
      (key) => pages[key].match(/<title>([^<]+)<\/title>/)?.[1],
    );
    expect(titles.every(Boolean)).toBe(true);
    expect(new Set(titles).size).toBe(titles.length);
    if (options.withImage) {
      expect(imageExists).toBe(true);
      expect(pages['index.html']).toContain(
        `property="og:image" content="${deployment}preview.png"`,
      );
      expect(pages['unlisted/index.html']).toContain(
        `name="twitter:image" content="${deployment}preview.png"`,
      );
      expect(pages['unlisted/index.html']).not.toContain('missing.png');
      expect(post).toContain(
        `property="og:image" content="${deployment}preview.png"`,
      );
      expect(newer).toContain(
        `property="og:image" content="${deployment}cover.png"`,
      );
      expect(newer).toContain(
        `src="${options.base}cover.png" alt="Example cover" width="640" height="360"`,
      );
    } else {
      expect(pages['index.html']).not.toContain('property="og:image"');
    }
  },
  30_000,
);

test('builds the blog empty state and omits SEO URLs when the production URL is unset', () => {
  const {
    log,
    pages,
    robots,
    sitemap,
    sitemapIndex,
    draftGenerated,
    publishedSampleGenerated,
  } = buildFixture({
    url: null,
    base: '/',
    emptyBlog: true,
  });
  expect(log).toContain('siteConfig.url is unset');
  expect(sitemap).toBeUndefined();
  expect(sitemapIndex).toBeUndefined();
  expect(robots).toBe('User-agent: *\nAllow: /\n');
  expect(pages['blog/index.html']).toContain(
    'No posts have been published yet.',
  );
  expect(draftGenerated).toBe(false);
  expect(publishedSampleGenerated).toBe(false);
  for (const html of Object.values(pages)) {
    expect(html).not.toMatch(
      /rel="canonical"|property="og:url"|property="og:image"/,
    );
  }
}, 30_000);

test('the content loader rejects invalid Markdown during a production build', () => {
  expect(() =>
    buildFixture({ url: null, base: '/', invalidContent: true }),
  ).toThrow(/bad-entry|description/);
}, 30_000);

test('builds the core site and published blog with Search disabled', () => {
  const { searchBundle, search, pages, publishedSampleGenerated } =
    buildFixture({
      url: null,
      base: '/',
      disableSearch: true,
    });
  expect(searchBundle).toBe(false);
  expect(search).toContain('Search is disabled for this site.');
  expect(search).not.toContain('data-site-search');
  expect(pages['index.html']).not.toContain('href="/search/"');
  expect(pages['about/index.html']).toContain('About this starter');
  expect(pages['example/index.html']).toContain('Planning a small website');
  expect(publishedSampleGenerated).toBe(true);
}, 30_000);

test.each([
  { removeBlog: true, removeSearch: false },
  { removeBlog: false, removeSearch: true },
  { removeBlog: true, removeSearch: true },
])(
  'builds with optional source removed ($removeBlog, $removeSearch)',
  (options) => {
    const result = buildFixture({ url: origin, base: '/starter/', ...options });
    for (const [file, suffix] of Object.entries(publicPages)) {
      expect(result.pages[file]).toContain(
        `rel="canonical" href="${origin}/starter/${suffix}"`,
      );
    }
    expect(result.pages['404.html']).toContain('noindex');
    expect(result.blogGenerated).toBe(!options.removeBlog);
    expect(result.publishedSampleGenerated).toBe(!options.removeBlog);
    expect(result.sitemap.includes(`${origin}/starter/blog/`)).toBe(
      !options.removeBlog,
    );
    expect(result.pages['index.html'].includes('href="/starter/blog/"')).toBe(
      !options.removeBlog,
    );
    expect(result.pages['index.html'].includes('href="/starter/search/"')).toBe(
      !options.removeSearch,
    );
    expect(result.searchBundle).toBe(!options.removeSearch);
    expect(Boolean(result.search)).toBe(!options.removeSearch);
    if (!options.removeSearch) {
      expect(result.fragments.map((fragment) => fragment.url).sort()).toEqual([
        '/',
        '/about/',
        '/example/',
      ]);
    }
  },
  30_000,
);
