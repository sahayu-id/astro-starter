import type { APIRoute } from 'astro';

import { absoluteSiteUrl } from '../utils/seo';
import { siteHref } from '../utils/site-href';

export const GET: APIRoute = ({ site }) => {
  const sitemap = absoluteSiteUrl(site, siteHref('/sitemap-index.xml'));
  const rules = ['User-agent: *', 'Allow: /'];
  if (sitemap) rules.push('', `Sitemap: ${sitemap}`);

  return new Response(`${rules.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
