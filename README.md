# Astro Starter

A general-purpose static website starter by [sahayu-id](https://github.com/sahayu-id). It provides the foundation for landing pages, company and business sites, portfolios, publications, documentation, marketing pages, and product showcases.

## Getting started

The stack is Astro, strict TypeScript, Tailwind CSS v4, and Bun, with ESLint, Prettier, and Vitest for quality checks. The output is static HTML, CSS, and small browser scripts.

Use the Bun version pinned in `package.json` and a Node.js version matching its `engines.node` range.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Astro. Run `bun run build` and then `bun run preview` to inspect the output with the same assets used for deployment.

The tooling uses TypeScript 6.0 for compatibility with Astro Check and TypeScript ESLint. The compiler override shares Astro's Rust compiler with ESLint and Prettier because the older native binding crashed on the kickoff machine.

| Command                | Purpose                                      |
| ---------------------- | -------------------------------------------- |
| `bun run check`        | Run Astro diagnostics and TypeScript checks. |
| `bun run lint`         | Lint Astro and TypeScript with ESLint.       |
| `bun run format`       | Format project files with Prettier.          |
| `bun run format:check` | Verify formatting without writing files.     |
| `bun run test`         | Run the Vitest suite once.                   |
| `bun run build`        | Generate a static site in `dist/`.           |
| `bun run preview`      | Serve the production build locally.          |

## Foundation

Astro routes live in `src/pages/`. Astro prerenders HTML and uses native HTML, CSS, and lightweight TypeScript when browser interaction is required. Follow the [deployment guide](docs/deployment.md) to publish `dist/`, configure a subpath, and serve the custom 404 with the correct HTTP status.

### Site configuration

Edit [`src/config/site.ts`](src/config/site.ts) to set the site name, description, document language, and footer attribution. Add `{ label, href }` items to `navigation` for the header and optionally to `footer.navigation` or `footer.socialLinks`. Reuse `sitePaths` for linked starter routes. Use paths such as `/about/` for site routes and absolute URLs for external links. Navigation prefixes site paths with Astro's configured base path. Use `siteHref()` for internal links in page content so they work on subpath deployments.

Set `url` in `src/config/site.ts` to your production HTTP(S) origin, such as `https://example.com`. A trailing slash is optional. Configure a deployment subpath with Astro's `base` option. For example, set `base: '/starter/'` in `astro.config.ts` for a site served at `https://example.com/starter/`. The starter defaults to `null`.

### Layouts and shared components

- `BaseLayout` owns the HTML document, global stylesheet, language, and title and description metadata.
- `MainLayout` composes the header, skip link, main landmark, and footer around page content.
- `Container` aligns content to the shared width and responsive gutters. `SiteHeader` and `SiteFooter` read site configuration and share `SiteNavigation`. The mobile menu uses a native disclosure.
- `PageHeader` gives content pages a shared title and introduction. [UI components](docs/components.md) such as `Card` provide smaller building blocks inside a page.

### Example pages

| Route       | Source                                     | Purpose                                                                           |
| ----------- | ------------------------------------------ | --------------------------------------------------------------------------------- |
| `/`         | [`index.astro`](src/pages/index.astro)     | Landing page with a hero, feature cards, introduction, and closing action.        |
| `/about/`   | [`about.astro`](src/pages/about.astro)     | Sample project overview and values.                                               |
| `/example/` | [`example.astro`](src/pages/example.astro) | Content page with a readable width, headings, lists, links, and a checklist card. |

Replace sample copy and page-specific data in the route files. Keep one-off section markup with its page. Move a pattern into `src/components/sections/` when another page needs the same structure and styling.

Create a page in `src/pages/` and place its content inside `MainLayout`. Supply a distinct `title` and `description`, and use one `h1` for the page heading.

```astro
---
import PageHeader from '../components/sections/PageHeader.astro';
import Container from '../components/ui/Container.astro';
import MainLayout from '../layouts/MainLayout.astro';
---

<MainLayout title="About" description="Learn about this site.">
  <Container class="py-16">
    <PageHeader title="About" description="Learn about this site." />
  </Container>
</MainLayout>
```

## SEO and crawler files

`MainLayout` passes metadata to `BaseLayout`. The document title combines the page title and site name. Open Graph and Twitter use that title and the page description by default. Override those values with `openGraph` and `twitter`, or omit the page title and description to use the site defaults.

```astro
<MainLayout
  title="Services"
  description="Explore our services and find the right fit for your project."
  openGraph={{ title: 'Explore our services', type: 'website' }}
  twitter={{ card: 'summary' }}
>
  <h1>Services</h1>
</MainLayout>
```

Canonicals and `og:url` use the configured origin and Astro's generated page path, including the deployment base. Queries and fragments are removed. Use `canonical="/services/"` to supply another path within the site, or `canonical={false}` to suppress it. The 404 emits `noindex, nofollow`.

For an optional social image, place a file such as `public/images/preview.jpg` in the project and set `socialImage: '/images/preview.jpg'` in `site.ts`. Pages can override it with `openGraph.image` or `twitter.image`. For broad sharing compatibility, use a JPEG or PNG around 1200 × 630 pixels. Image tags require an existing local file and a configured production origin.

With a production origin, `@astrojs/sitemap` writes `dist/sitemap-index.xml` and its numbered sitemap files from Astro's generated routes. The 404 and routes under `/private/` or `/drafts/` are excluded and marked `noindex` when using the shared layout. Add site-relative paths to `siteConfig.unlistedPaths` or set `robots="noindex, follow"` on a shared layout to exclude pages from the sitemap and Search. These settings control discovery. Any generated route remains publicly accessible.

Edit `src/pages/robots.txt.ts` to customize the default allow rules. It emits `dist/robots.txt` and adds the deployed sitemap index URL when configured. For a site hosted under a subpath, the file is served under that subpath. Coordinate with the host to publish crawler rules at the origin's `/robots.txt` when you control it.

When `url` is `null`, the build warns and still produces static pages, social text metadata, and permissive robots rules. Absolute canonical and social URLs, sitemap files, and the robots sitemap directive require the configured origin.

## Content Collections

The `pages` collection loads Markdown from `src/content/pages/` using the glob loader in `src/content.config.ts`. It validates the frontmatter with the schema in `src/content/page-schema.ts`. Add an entry there with the following frontmatter and your Markdown body.

```yaml
---
title: Our services
description: A short description of what we offer.
draft: true
---
```

The title and description must be nonempty strings. `draft` is optional and defaults to `false`. The included sample entry is replaceable and marked as a draft. The generic `pages` collection has no routes. When you add routes for that collection, filter out draft entries before generating public paths.

## Optional Blog

The starter includes a static listing at `/blog/` and a replaceable published example. Add posts under `src/content/blog/`. Set `draft: true` to keep a post out of both the listing and generated routes. Remove the Blog item from `siteConfig.navigation` to hide the navigation link. The [Blog guide](docs/blog.md) covers the schema, optional cover images, templates, and module removal.

To remove Blog, delete `src/pages/blog/`, `src/components/blog/`, and `src/content/blog/`. Remove its collection registration and navigation entry, then adjust the Blog tests as described in the guide.

## Optional Search

Search is enabled by default. Set `searchEnabled` in `src/config/site.ts` to control the navigation item and build-time Pagefind indexing. Run `bun run build` and `bun run preview` to try `/search/`. Deploy the entire `dist/` directory, including `dist/pagefind/`. See the [Search guide](docs/search.md) for scope, customization, deployment, and removal.

For full removal, delete the Search route, components, and build integration, then remove the Pagefind dependency and Search references as described in the guide.

## Design tokens and themes

Edit [`src/styles/theme.css`](src/styles/theme.css) to customize the light palette in `:root` and the dark palette inside `@variant dark`. Keep foreground and background pairs readable in both themes. [`src/styles/tokens.css`](src/styles/tokens.css) defines typography, spacing, widths, borders, radii, shadows, motion, and focus. Edit `--type-sans` or the type scale there to change typography. The default font uses the system stack.

Use the shared Tailwind utilities exposed by [`src/styles/global.css`](src/styles/global.css), such as `bg-background`, `text-muted-foreground`, `bg-primary` with `text-primary-foreground`, `border-border`, `max-w-copy`, and `py-section`.

The header's **Theme** select offers Light, Dark, and System. A valid saved choice in local storage under `astro-starter:theme` takes precedence over `defaultTheme` in [`src/config/site.ts`](src/config/site.ts), which defaults to `system`. System reacts to the OS preference in CSS, and Light and Dark stay fixed. If storage is unavailable, the configured theme initializes the page and changes still apply until navigation or reload.

The document carries its configured theme in its HTML. A small inline head script restores a saved preference before the body renders. With JavaScript disabled, the configured theme and CSS system detection still work and the select is disabled.

## Project references

- [UI components and usage](docs/components.md)
- [Blog module](docs/blog.md)
- [Search module](docs/search.md)
- [Deployment](docs/deployment.md)
- [Product requirements](docs/PRD.md)
- [Technical design](docs/TECHNICAL-DESIGN.md)
- [Implementation plan](docs/IMPLEMENTATION-PLAN.md)
- [Changelog and known limitations](CHANGELOG.md)
- [MIT license](LICENSE)
