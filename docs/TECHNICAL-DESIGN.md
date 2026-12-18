# Technical Design Document

# Astro Starter

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| Astro | Website framework |
| TypeScript | Application language |
| Bun | Package manager and runtime tooling |
| Tailwind CSS v4 | Utility-first styling |
| CSS Variables | Design tokens and theming |
| Astro Content Collections | Structured content, when needed |
| Vitest | Unit testing |
| Prettier | Code formatting |
| ESLint | Linting for Astro and TypeScript |
| Git | Version control |

Use Astro's native capabilities whenever possible. Avoid introducing dependencies for functionality already provided by Astro or the browser.

## 2. Rendering Architecture

The default output must be static.

```ts
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
});
```

All pages should be prerendered during production builds. Client-side JavaScript is allowed only when required for interactive functionality. Do not introduce SSR adapters or server runtime dependencies.

## 3. Directory Structure

Source files are organized as follows. Add `public/` for files copied unchanged and `src/assets/` for imported assets when needed.

```text
src/
├── components/
│   ├── blog/          # Optional Blog presentation
│   ├── layout/        # Header, navigation, and footer
│   ├── search/        # Optional Search form and browser controller
│   ├── sections/      # Shared page sections
│   └── ui/            # Container, theme selector, and other primitives
├── config/site.ts     # Site identity, navigation, and feature settings
├── content/
│   ├── blog/          # Optional Blog schema, queries, and Markdown
│   ├── pages/         # Generic Markdown entries
│   └── page-schema.ts
├── content.config.ts
├── integrations/    # Static build and indexing helpers
├── layouts/          # BaseLayout and MainLayout
├── pages/            # Astro routes and the robots.txt endpoint
├── scripts/theme.ts
├── styles/           # Global Tailwind entry, controls, tokens, themes
└── utils/            # Deployment links, SEO, and public image resolution
tests/                # Vitest units, rendering, and isolated build fixtures
docs/                 # Project specifications, deployment, and module guides
```

## 4. Architectural Boundaries

### Core

Responsible for Astro configuration, site configuration, base layouts, SEO foundation, theme system, and shared design tokens. Core must not depend on optional modules.

### Shared

Responsible for generic UI components, shared utilities, and common presentation patterns. Shared must not contain business-specific logic.

### Modules

Responsible for optional website capabilities such as Blog, Search, FAQ, Testimonials, and Contact. Modules may depend on Core and Shared.

### Pages

Pages compose layouts, components, and modules. Pages should not become repositories for reusable component logic.

The landing page owns its feature data and section markup. About and Example reuse `PageHeader` for their title and introduction. All three pages use `MainLayout` for the site shell and document metadata. Navigation and page links use shared route paths and resolve them against Astro's deployment base.

## 5. Tailwind and Design Tokens

Tailwind CSS v4 uses the official Vite plugin. `global.css` exposes CSS custom properties to utilities through `@theme inline`. Consume the semantic tokens for consistent colors across themes.

| File | Tokens |
| --- | --- |
| `src/styles/theme.css` | Background and foreground, surface and surface foreground, muted and muted foreground, primary and primary foreground, secondary and secondary foreground, accent and accent foreground, border, input, ring, destructive, and paired success and warning colors. |
| `src/styles/tokens.css` | System font family, type scale, weights, line heights, tracking, spacing unit, container and reading widths, responsive gutters and section spacing, radii, border width, shadow, transition timing, and focus dimensions. |

Edit the OKLCH values for each palette in `theme.css`. The root declarations provide the light fallback. The dark variant applies the dark declarations for `data-theme="dark"` and for `data-theme="system"` when the OS prefers dark. The palette sets `color-scheme` for native controls. Transition duration becomes zero under reduced motion.

`BaseLayout` writes the configured preference to `data-theme`. Its pre-paint script validates and restores any stored preference. `ThemeToggle` uses a native select and updates that attribute and the `astro-starter:theme` local storage entry through `src/scripts/theme.ts`. The media query reacts to OS changes without a JavaScript listener.

## 6. Site Configuration

Define site identity, language, production origin, default theme preference, navigation, and footer links in `src/config/site.ts`. The production origin defaults to `null` and is validated before it becomes Astro's `site` setting. Configure any deployment prefix separately with Astro's `base` option. Set `defaultTheme` to `light`, `dark`, or `system`.

`BaseLayout` renders the shared document and basic metadata. `MainLayout` is the standard page layout, adding the header, skip link, main landmark, and footer. Pages use the shared `Container` to align content with the header and footer.

## 7. SEO Architecture

`BaseLayout` renders the centralized title, description, canonical, Open Graph, Twitter, and robots metadata resolved in `src/utils/seo.ts`. Canonical URLs use Astro's rendered pathname with the configured origin. Optional image paths resolve to existing local files in `public/`.

The official sitemap integration runs only with a production origin. Sitemap filtering and the document's `noindex` defaults share the 404, private, draft, and configured exclusions. The sitemap integration also checks rendered page metadata for explicit `noindex` directives. `src/pages/robots.txt.ts` emits a permissive static file with the sitemap index URL when configured. The build logs an SEO warning when the origin is unset.

## 8. Interactive Components

Reusable controls live in `src/components/ui/`. Their typed props extend native HTML attributes and their appearance uses shared tokens. Form fields share label, description, and error conventions and preserve native form behavior. See [the component guide](components.md) for the public API.

Astro components should remain server-rendered unless browser interaction is necessary.

For interactions, use:

- Native HTML elements
- CSS
- Small vanilla TypeScript modules

The starter uses native disclosure for mobile navigation and a small script for the theme selector. The search controller loads only on the Search route. Avoid adding a client-side framework solely to implement simple interactions.

## 9. Content Architecture

The generic `pages` collection in `src/content.config.ts` uses Astro's build-time glob loader to read Markdown under `src/content/pages/`. Its Zod schema in `src/content/page-schema.ts` requires a title and description and defaults `draft` to `false`. Routes selecting collection entries for publication must filter drafts. The existing pages remain Astro routes.

The optional `blog` collection is registered alongside `pages`, with its schema, Markdown, and query in `src/content/blog/`. The listing and detail route share one published-post query. Astro renders the filtered Markdown in `getStaticPaths()` routes, so the sitemap only discovers the listing and published post pages. Blog presentation lives in `src/components/blog/` and composes the shared components and layout. The site configuration provides the optional navigation entry. [Blog guide](blog.md)

The optional Search module runs Pagefind after Astro writes the static output. The integration indexes marked main content, and the shared layouts apply the unlisted-route policy and explicit noindex directives. The Blog listing opts out so results point to posts. Drafts generate no HTML because of the Blog publication query. The search page loads Pagefind on the first submitted term and requests detail data for up to 15 hits. [Search guide](search.md)

## 10. Testing Strategy

Use Vitest for utilities and logic that benefit from unit tests.

Testing priorities:

- SEO utility functions
- Configuration validation
- Content-related utilities
- Theme-related logic where testable

Build fixtures cover root and subpath deployments, an unset origin, and independent module removal. Release verification also includes a frozen install, Astro checks, lint, formatting, and browser checks for keyboard navigation, color themes, responsive layout, and reduced motion. See the [deployment guide](deployment.md) for static hosting conventions.

## 11. Dependency Policy

Dependencies must have a clear purpose.

- Prefer Astro native functionality.
- Avoid redundant libraries.
- No default UI framework integration.
- No unnecessary runtime dependencies.
- Optional integrations must be isolated.
- Keep development tooling separate from production dependencies.

## 12. Branding and Licensing

- Repository owner: `sahayu-id`
- Suggested repository: `sahayu-id/astro-starter`
- License: MIT
- Documentation: English
- Project name: `astro-starter`

Copyright attribution should use `sahayu-id`, not an individual contributor.

## 13. Configuration and Tooling

Use Bun for all package management commands.

Provide standard scripts for:

- `dev`
- `build`
- `preview`
- `check`
- `lint`
- `format`
- `format:check`
- `test`

Use the official Astro TypeScript configuration as the foundation, with strict type checking. Use ESLint with the Astro and TypeScript ESLint recommended configurations.

## 14. Technical Constraints

- No mandatory backend.
- No mandatory database.
- No mandatory authentication.
- No default React/Vue/Svelte integration.
- No unnecessary client-side JavaScript.
- No unnecessary abstraction layers.
- No dependency on a particular hosting provider.
