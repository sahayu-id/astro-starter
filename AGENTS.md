# Repository Guidelines

## Project Structure & Module Organization

Read the [product requirements](docs/PRD.md), [technical design](docs/TECHNICAL-DESIGN.md), and [implementation plan](docs/IMPLEMENTATION-PLAN.md) for scope, architecture, and acceptance criteria.

Put Astro routes in `src/pages/`, layouts in `src/layouts/`, and shared components in `src/components/{ui,layout,sections}/`. Keep site settings and navigation in `src/config/site.ts`, shared logic in `src/utils/`, and design tokens in `src/styles/`. Use `src/assets/` for imported assets and `public/` for files served as-is. Keep Blog and Search independently removable.

## Build, Test & Development Commands

Use the Bun and Node.js versions listed in `package.json`.

- `bun install --frozen-lockfile` installs the locked dependencies.
- `bun run dev` starts the Astro development server.
- `bun run build` generates the static site. `bun run preview` serves that build locally.
- `bun run check` runs Astro and TypeScript checks. `bun run lint` runs ESLint.
- `bun run format` applies Prettier formatting. `bun run format:check` verifies it.
- `bun run test` runs the Vitest suite through the project script.

## Coding Style & Naming

Use strict TypeScript and let Prettier format source files, including indentation. Use PascalCase for Astro components and layouts, such as `BaseLayout.astro`, and lowercase route filenames, such as `about.astro`. Use semantic CSS custom properties with Tailwind CSS v4. Prefer native HTML and CSS, with small TypeScript modules for browser interaction. Resolve site links through `siteHref()` so they work under a deployment base path.

## Testing

Add Vitest tests in `tests/` and name them after the behavior they cover, for example `seo.test.ts`. Run the checks and production build before submitting changes. Verify responsive layouts, keyboard navigation, and both color themes for UI changes. Use isolated build fixtures for temporary production origins, base paths, and module removal.

## Commits & Pull Requests

Use short, imperative commit subjects. In pull requests, summarize the change, report the checks you ran, link related issues when available, and include screenshots for visible UI changes.
