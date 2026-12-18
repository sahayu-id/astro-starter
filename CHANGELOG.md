# Changelog

## astro-starter v1.0.0

Initial release of a reusable, static-first Astro starter for landing pages, company sites, portfolios, and content-driven websites.

- Astro and strict TypeScript with a Bun workflow and a frozen lockfile.
- Tailwind CSS v4 semantic design tokens with Light, Dark, and System themes.
- Shared static layouts and accessible native navigation, theme selector, and form controls.
- Landing, About, Example, and custom 404 pages with centralized site configuration.
- Canonical, Open Graph, and Twitter metadata, conditional sitemap generation, and `robots.txt`, with root and subpath deployment support.
- Typed Markdown collections and an independently removable Blog with build-time publication and draft filtering.
- Optional Pagefind Search that indexes published content at build time and loads the browser engine when a query is submitted.
- Contributor, component, module, and deployment guides, plus Astro Check, ESLint, Prettier, and Vitest tooling.

### Known limitations

- Pagefind stays pinned to `1.4.0` because the tested `1.6.0` Linux x64 executable failed with an illegal instruction. Corrupt word chunks served as successful binary responses can yield incomplete search results.
- Browser verification covered Chromium. Static serving was verified locally. Verify routing, assets, and HTTP 404 responses on the production host.
- Subpath deployments require mounting the static output under Astro's configured base. Crawlers read robots rules at the origin root, which can require separate host configuration. See the [deployment guide](docs/deployment.md).
