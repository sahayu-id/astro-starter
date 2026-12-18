# Optional Blog

The starter ships with the Blog routes and navigation link enabled. The listing is at `/blog/`, and a replaceable published post shows the detail layout. The Blog uses the existing layout, theme, Card, PageHeader, and SEO metadata.

## Add a post

Create a Markdown file under `src/content/blog/`. The filename supplies the slug, and a subdirectory becomes part of the route. For example, `guides/write-a-homepage.md` becomes `/blog/guides/write-a-homepage/`.

```yaml
---
title: Write a homepage
description: A short checklist for introducing your website.
pubDate: '2026-01-12'
updatedDate: '2026-01-15'
author: Example author
draft: false
---
```

Follow the frontmatter with Markdown. Start sections at heading level 2 because the detail template renders the title as a level 1 heading.

| Field                  | Use                                                                                                                                |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `title`, `description` | Required nonempty text.                                                                                                            |
| `pubDate`              | Required calendar date in `YYYY-MM-DD` format.                                                                                     |
| `draft`                | Boolean that defaults to `false`. Set it to `true` to keep an entry unpublished.                                                   |
| `updatedDate`          | Optional date on or after `pubDate`.                                                                                               |
| `author`               | Optional display name.                                                                                                             |
| `coverImage`           | Optional object with `src`, `alt`, `width`, and `height`. Use an existing image under `public/` and give its dimensions in pixels. |

For a cover, place the file in `public/` and add fields like these to the frontmatter.

```yaml
coverImage:
  src: /images/writing-desk.jpg
  alt: A notebook and pencil on a writing desk
  width: 1200
  height: 630
```

The listing shows newest posts first. Draft entries stay in the source collection and are excluded from the listing, generated pages, sitemap, and Search in development and production. Change `draft` to `false` when the post is ready to publish.

## Customize or remove

- Edit `src/pages/blog/index.astro` for listing copy and layout, and `src/pages/blog/[...slug].astro` for detail layout and Markdown styles.
- Edit `src/components/blog/` for the card and post header. The detail page sets the Open Graph type to `article` and uses the cover image when supplied. The shared SEO setup handles canonical URLs, the default social image, and sitemap generation when a production origin is configured.
- Add or remove the Blog item in `siteConfig.navigation` to show or hide the navigation link. The public routes are available as long as their files exist.
- To remove the module, remove `src/pages/blog/`, `src/components/blog/`, and `src/content/blog/`. Remove the Blog import and collection registration from `src/content.config.ts` and the Blog entry and path from `src/config/site.ts`. Remove the blog schema test and adjust the blog expectations in the deployment and navigation tests. The generic `pages` collection and optional Search continue to work.
