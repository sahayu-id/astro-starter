# Static Deployment

## Build and publish

Use the Bun and Node.js versions declared in `package.json`.

```sh
bun install --frozen-lockfile
bun run build
bun run preview
```

Set `siteConfig.url` in `src/config/site.ts` to your HTTPS production origin. Keep the hostname and any deployment prefix in separate settings. The build works with `url: null` for previews or staging. In that configuration it omits canonical and absolute social URLs, sitemap files, and the sitemap directive in `robots.txt`.

Publish the full `dist/` directory using a static host. The default Astro output uses directory index files such as `about/index.html`. Configure the host to serve those files for routes like `/about/`. Publish HTML, `_astro/` assets when present, and `pagefind/` when Search is enabled in the same deployment. Serve JavaScript files with a JavaScript MIME type.

## Root and subpath hosting

- For a root deployment, leave Astro's `base` unset and publish `dist/` at `/`.
- For a deployment at `https://example.com/starter/`, set `siteConfig.url` to `https://example.com`, set `base: '/starter/'` in `astro.config.ts`, and mount the contents of `dist/` at `/starter/`. Astro keeps `dist/index.html` at the top of the output directory. Use `siteHref()` for internal links.

The sitemap and generated `robots.txt` are served at the deployment path. Crawlers look for robots rules at the origin's `/robots.txt`. When deploying under a prefix, have the administrator of the origin add the deployed sitemap URL to that file if you control the origin. [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html#section-2.3)

## Missing pages

Configure the host to respond to unknown URLs with `dist/404.html` and an HTTP `404` status. For a subpath deployment, scope the error handling to that mount. The custom page has `noindex` metadata and the home link uses the configured base.
