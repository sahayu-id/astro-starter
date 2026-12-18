import { base } from 'astro:config/server';

/** Prefix a root-relative site link with Astro's configured deployment base. */
export function siteHref(path: string): string {
  return `${base.replace(/\/$/, '')}${path}`;
}
