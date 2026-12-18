# Implementation Plan

# Astro Starter

## 1. Implementation Strategy

Implementation should proceed incrementally. Each phase must produce a working and verifiable result. Do not implement all optional features before the core foundation is stable.

## Phase 1 — Project Initialization

### Tasks

- Initialize Astro project.
- Configure TypeScript.
- Configure Bun.
- Install and configure Tailwind CSS v4.
- Configure Astro static output.
- Configure Git.
- Add MIT license.
- Establish repository metadata.
- Add README.

### Acceptance Criteria

- Bun installation works.
- Development server works.
- Production build works.
- Static output is generated.
- Type checking passes.

## Phase 2 — Core Architecture

### Tasks

- Create the initial directory structure.
- Implement site configuration.
- Implement BaseLayout.
- Implement MainLayout as the standard page layout.
- Implement shared Container.
- Implement Header.
- Implement Navigation.
- Implement Footer.
- Implement 404 page.

### Acceptance Criteria

- Layouts are reusable.
- Site configuration is centralized.
- Components have clear responsibilities.
- No unnecessary dependencies are introduced.

## Phase 3 — Design System

### Tasks

- Configure Tailwind CSS v4.
- Implement primitive tokens.
- Implement semantic tokens.
- Implement component tokens where needed.
- Establish typography.
- Establish spacing conventions.
- Establish responsive conventions.
- Implement light and dark themes.
- Implement system theme detection.
- Implement theme persistence.
- Use the configured preference on first load and restore saved choices before rendering.

### Acceptance Criteria

- Theme switching works.
- Theme preference persists.
- System follows OS changes, and explicit Light and Dark choices stay fixed.
- No significant theme flash.
- Components use shared tokens.

## Phase 4 — UI Components

### Tasks

Implement Button, Card, Badge, Input, Textarea, Select, Checkbox, and RadioGroup. Reuse the existing Container and keep the remaining PRD components in the backlog until a page composition needs them.

### Acceptance Criteria

- Components are reusable.
- Variants are documented.
- Keyboard focus, native form behavior, and label and error associations are verified.
- Components render to static HTML and CSS.

## Phase 5 — Website Foundation

### Tasks

- Create landing, about, and generic content examples at `/`, `/about/`, and `/example/`.
- Add the routes to the existing responsive navigation and use the shared footer.
- Share the page header between the two content pages. Keep the landing hero and one-off sections in their route files.
- Provide distinct page metadata through `MainLayout`.

### Acceptance Criteria

- Starter demonstrates multiple page compositions.
- Pages are responsive.
- Components can be recombined without modifying Core.
- Internal links resolve to generated pages and existing section anchors.

## Phase 6 — SEO and Content

### Tasks

- Validate the production origin and resolve page metadata, canonicals, Open Graph, and Twitter centrally.
- Generate a filtered sitemap and static robots file when configured. Keep the build usable without a production origin.
- Validate generic Markdown entries with a build-time collection and include one replaceable draft sample.

### Acceptance Criteria

- SEO metadata is configurable.
- Canonicals, sitemap, and crawler files are verified for root, subpath, and unconfigured deployments.
- Content schemas are validated.
- No duplicate metadata.

## Phase 7 — Optional Modules

Implement independently.

### Blog

- Dedicated Markdown schema with publication and optional update dates, author, and a local cover.
- Static listing ordered by publication date and static Markdown detail pages.
- Shared draft filter for listing and path generation, with published and draft example posts.
- Existing SEO, sitemap, and base-path integration.

### FAQ

- Reusable accordion-based FAQ

### Testimonials

- Testimonial data
- Testimonial presentation

### Contact

- Contact section
- External form service integration

### Acceptance Criteria

- Modules are optional.
- Unused modules do not introduce dependencies.
- Core remains independent.

## Phase 8 — Optional Module: Search

### Tasks

- Add an optional search page and centralized navigation entry.
- Generate a Pagefind index from public static content after the production build.
- Verify search states, exclusion rules, base-path deployments, and builds with Search disabled.

### Quality Checks

- Run Astro checks.
- Run production build.
- Run linting.
- Run formatting checks.
- Run unit tests.
- Verify responsive layouts.
- Verify keyboard navigation.
- Verify dark mode.
- Inspect generated HTML.
- Check SEO metadata.

### Acceptance Criteria

All required validation commands pass. Document any known limitations.

## Phase 9 — QA and Hardening

- Audit configuration, build output, accessibility, dependency reproducibility, and English documentation.
- Verify root and subpath deployment, an unset production origin, and independent Blog and Search removal.
- Verify keyboard navigation, both themes at mobile and desktop sizes, reduced motion, and Search result and error states in the browser.
- Run the frozen Bun install, Astro checks, lint, formatting, full test suite, and production build.
- Record output size and remaining limitations. Keep hosting instructions in [the deployment guide](deployment.md).

## Phase 10 — Release Preparation

### Tasks

- Review project structure.
- Remove unused dependencies.
- Verify clean installation.
- Verify production build.
- Review documentation.
- Review license and copyright.
- Prepare initial release.

### Acceptance Criteria

- Fresh clone works.
- No uncommitted accidental artifacts.
- All required checks pass.
- Documentation is complete.
- Project is ready for public use.

## 2. Suggested Development Order

| Order | Phase | Priority |
|---|---|---|
| 1 | Initialization | Critical |
| 2 | Core architecture | Critical |
| 3 | Design system | Critical |
| 4 | UI components | High |
| 5 | Website foundation | High |
| 6 | SEO and content | High |
| 7 | Optional modules | Medium |
| 8 | Optional Search and quality checks | Critical |
| 9 | QA and hardening | High |
| 10 | Release | High |

## 3. Agent Working Rules

The coding agent must:

1. Read PRD and Technical Design before implementation.
2. Follow the established architectural boundaries.
3. Avoid unapproved technology changes.
4. Avoid unnecessary dependencies.
5. Implement one phase at a time.
6. Run relevant checks after changes.
7. Report modified files and implementation decisions.
8. Document deviations from the specification.
9. Never claim a test passed without executing it.
10. Never push or publish changes without explicit authorization.

## 4. Completion Report

At the end of each phase, report:

- Completed tasks
- Modified and created files
- Dependencies added or removed
- Commands executed
- Test results
- Known issues
- Remaining tasks
- Suggested next phase

## 5. Definition of Done

The starter is complete when:

- All mandatory requirements are implemented.
- Core architecture is stable.
- Design system works.
- Example website is usable.
- Optional modules are documented.
- Production build succeeds.
- Type checking and quality checks pass.
- Documentation is complete.
- Repository is ready for public release.
