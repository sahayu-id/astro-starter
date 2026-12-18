# Optional Search

Search runs in the browser at `/search/`. Pagefind indexes Astro's generated HTML and returns relevant results from a chunked static index. It is the only build dependency for Search. The starter pins Pagefind 1.4.0 because the 1.6.0 Linux x64 executable failed with an illegal instruction on the development machine.

## Enable and deploy

1. Set `searchEnabled = true` in `src/config/site.ts`. The starter enables it by default.
2. Run `bun run build`, then `bun run preview`. Ordinary `bun run dev` builds no search index.
3. Deploy the entire `dist/` directory, including `pagefind/`. For a subpath deployment, configure Astro's `base` and mount the output there. Search uses that base for its assets and result links.

Rebuild and deploy the HTML and index together when content changes. Search needs JavaScript and WebAssembly. It loads Pagefind after the first nonempty submission and shows up to 15 linked results per query.

Serve Pagefind assets as static files. Avoid rewriting asset requests to an HTML page. Search announces load errors in its status region. In browsers that expose resource response details it also detects failed chunk requests and HTML fallback responses. Pagefind 1.4.0 can swallow a decoding error for a corrupt word chunk served as HTTP 200 binary data and return incomplete results.

## Content and customization

The starter indexes Home, About, Example, and published Blog posts. The Blog listing opts out to avoid duplicating post summaries. Draft posts produce no HTML because they use the existing publication filter. The custom 404, Search, unlisted and private routes, and pages marked `noindex` are excluded.

Use `MainLayout` to mark eligible main content automatically. Pass `searchIndex={false}` to keep a page out of search, or add `data-pagefind-ignore` to a block to omit it. Add a path to `siteConfig.unlistedPaths` to keep it out of both search and the sitemap. An enabled index needs at least one indexable page.

Edit `src/pages/search.astro` for the page heading and introduction. The labeled form, browser controller, and result markup live in `src/components/search/`.

## Disable or remove

Set `searchEnabled = false` to hide the navigation link and skip indexing. The route displays a disabled message. To remove Search entirely, also remove its route, components, integration and Astro configuration entry, and the `pagefind` development dependency. Remove Search's navigation and layout indexing markers and adjust search-specific tests alongside those files. Blog works independently.
