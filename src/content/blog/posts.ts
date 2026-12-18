import { getCollection } from 'astro:content';

import { siteConfig, sitePaths } from '../../config/site';
import { siteHref } from '../../utils/site-href';

export async function getPublishedBlogPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort(
    (a, b) =>
      b.data.pubDate.getTime() - a.data.pubDate.getTime() ||
      a.id.localeCompare(b.id),
  );
}

export function blogPostHref(id: string): string {
  const slug = id.split('/').map(encodeURIComponent).join('/');
  return siteHref(`${sitePaths.blog}${slug}/`);
}

const dateFormatter = new Intl.DateTimeFormat(siteConfig.language, {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export function blogDate(date: Date) {
  return {
    iso: date.toISOString().slice(0, 10),
    label: dateFormatter.format(date),
  };
}
