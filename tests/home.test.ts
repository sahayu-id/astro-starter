import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import SiteNavigation from '../src/components/layout/SiteNavigation.astro';
import { siteConfig } from '../src/config/site';
import NotFound from '../src/pages/404.astro';
import Home from '../src/pages/index.astro';

test('composes the homepage with site metadata, navigation, main content, and footer', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Home, {
    request: new Request('http://localhost/'),
  });

  expect(html).toContain(
    `<html lang="${siteConfig.language}" data-theme="${siteConfig.defaultTheme}">`,
  );
  expect(html).toContain(
    `<title>Build your next website | ${siteConfig.name}</title>`,
  );
  expect(html).toMatch(/<meta name="description" content="[^"]+"/);
  expect(html).toMatch(/<header\b[^>]*>[\s\S]*<nav aria-label="Primary">/);
  expect(html).toMatch(/<main\b[^>]*id="main-content"[^>]*>[\s\S]*<h1\b/);
  expect(html).toContain('href="#main-content"');
  expect(html).toMatch(/<details\b[^>]*>\s*<summary\b[^>]*>Menu<\/summary>/);
  expect(html).toMatch(
    /<label\b[^>]*>\s*Theme\s*<select\b[^>]*data-theme-control/,
  );
  expect(
    html.match(/<option\b[^>]*value="(?:light|dark|system)"/g),
  ).toHaveLength(3);

  expect(html).toMatch(/<a\b[^>]*href="\/"[^>]*aria-current="page"/);
  expect(html).toContain(siteConfig.footer.copyrightHolder);
  expect(html).toMatch(/<\/main>\s*<footer\b/);
});

test('marks an exact page link current and keeps external links intact', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(SiteNavigation, {
    request: new Request('http://localhost/about/'),
    props: {
      label: 'Primary',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About', href: '/about' },
        {
          label: 'Project',
          href: 'https://github.com/sahayu-id/astro-starter',
        },
      ],
    },
  });

  expect(html).toMatch(/href="\/about"[^>]*aria-current="page"/);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toContain('href="https://github.com/sahayu-id/astro-starter"');
});

test('renders the custom 404 with a page-specific title and return-home link', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(NotFound, {
    request: new Request('http://localhost/missing/'),
  });

  expect(html).toContain(`<title>Page not found | ${siteConfig.name}</title>`);
  expect(html).toMatch(
    /<main\b[^>]*>[\s\S]*<h1\b[^>]*>\s*Page not found\s*<\/h1>/,
  );
  expect(html).toMatch(/<a\b[^>]*href="\/"[^>]*>\s*Return home\s*<\/a>/);
  expect(html).not.toContain('aria-current="page"');
});
