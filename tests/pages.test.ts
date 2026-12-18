import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, expect, test } from 'vitest';

import { siteConfig, sitePaths } from '../src/config/site';
import NotFound from '../src/pages/404.astro';
import About from '../src/pages/about.astro';
import Example from '../src/pages/example.astro';
import Home from '../src/pages/index.astro';

const origin = 'http://localhost';
const pages = [
  {
    path: sitePaths.home,
    component: Home,
    sections: ['features-title', 'introduction-title', 'next-step-title'],
  },
  {
    path: sitePaths.about,
    component: About,
    sections: ['overview-title', 'values-title'],
  },
  {
    path: sitePaths.example,
    component: Example,
    sections: ['essentials-title', 'page-order-title', 'customization-title'],
  },
] as const;

const rendered = new Map<string, string>();

beforeAll(async () => {
  const container = await AstroContainer.create();
  for (const { path, component } of [
    ...pages,
    { path: '/404.html', component: NotFound },
  ]) {
    rendered.set(
      path,
      await container.renderToString(component, {
        request: new Request(new URL(path, origin)),
      }),
    );
  }
});

test.each(pages)(
  'renders the shared shell and main sections for $path',
  ({ path, sections }) => {
    const html = rendered.get(path)!;
    const main =
      html.match(
        /<main\b[^>]*id="main-content"[^>]*>([\s\S]*?)<\/main>/,
      )?.[1] ?? '';
    const headings = [...main.matchAll(/<h([1-6])\b/g)].map((match) =>
      Number(match[1]),
    );

    expect(html).toContain(`<html lang="${siteConfig.language}"`);
    expect(html).toContain('href="#main-content"');
    expect(html).toEqual(expect.stringContaining('<footer'));
    expect(headings[0]).toBe(1);
    expect(headings.filter((heading) => heading === 1)).toHaveLength(1);
    expect(
      headings.every(
        (level, index) => index === 0 || level <= headings[index - 1] + 1,
      ),
    ).toBe(true);

    for (const section of sections) {
      expect(main).toContain(`id="${section}"`);
      expect(main).toContain(`aria-labelledby="${section}"`);
    }

    const navigation =
      html.match(/<nav aria-label="Primary">([\s\S]*?)<\/nav>/)?.[1] ?? '';
    for (const { href, label } of siteConfig.navigation) {
      expect(navigation).toContain(`href="${href}"`);
      expect(navigation).toMatch(new RegExp(`>\\s*${label}\\s*</a>`));
    }
    expect(navigation).toContain(`href="${path}" aria-current="page"`);
  },
);

test('uses a unique nonempty title and description for every page', () => {
  const titles = [...rendered.values()].map((html) =>
    html.match(/<title>([^<]+)<\/title>/)?.[1].trim(),
  );
  const descriptions = [...rendered.values()].map((html) =>
    html.match(/<meta name="description" content="([^"]+)"/)?.[1].trim(),
  );

  for (const metadata of [titles, descriptions]) {
    expect(metadata.every(Boolean)).toBe(true);
    expect(new Set(metadata).size).toBe(rendered.size);
  }
});

test('shows ordinary content markup and a reusable card in the example', () => {
  const html = rendered.get(sitePaths.example)!;
  expect(html).toMatch(/<h3\b[^>]*>\s*What to collect\s*<\/h3>/);
  expect(html).toMatch(/<ul\b[^>]*>\s*<li>A short description/);
  expect(html).toMatch(/<ol\b[^>]*>\s*<li>\s*Write a homepage/);
  expect(html).toContain('id="make-it-yours"');
});

test('links only to existing internal pages and fragments', () => {
  // The generated blog listing and its links are exercised in the build fixtures.
  const routes = new Set([
    ...rendered.keys(),
    sitePaths.blog,
    sitePaths.search,
  ]);
  for (const [path, html] of rendered) {
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const destination = new URL(href, new URL(path, origin));
      if (destination.origin !== origin) continue;

      expect(routes.has(destination.pathname), `${path} links to ${href}`).toBe(
        true,
      );
      if (destination.hash) {
        expect(
          rendered.get(destination.pathname),
          `${path} links to ${href}`,
        ).toContain(`id="${destination.hash.slice(1)}"`);
      }
    }
  }
});
