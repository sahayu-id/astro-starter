import { siteConfig } from '../config/site';

export interface PageMetadata {
  title?: string;
  description?: string;
  canonical?: `/${string}` | false;
  openGraph?: {
    title?: string;
    description?: string;
    type?: 'website' | 'article';
    image?: `/${string}`;
  };
  twitter?: {
    card?: 'summary' | 'summary_large_image';
    title?: string;
    description?: string;
    image?: `/${string}`;
  };
  robots?: string;
}

/** The origin is configured once. Astro's base config owns any deployment prefix. */
export function normalizeSiteUrl(value: string | null): string | undefined {
  if (value === null) return undefined;

  const input = value.trim();
  const url = URL.parse(input);
  if (
    !/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(input) ||
    !url ||
    url.username ||
    url.password ||
    url.pathname !== '/'
  ) {
    throw new Error(
      'siteConfig.url must be an absolute HTTP(S) origin. Set subpaths with Astro’s base option, or use null for an unconfigured site.',
    );
  }
  return url.origin;
}

function normalizedPath(path: string): string {
  return path.replace(/\/{2,}/g, '/').replace(/\/$/, '') || '/';
}

export function isUnlistedRoute(pathname: string, base: string): boolean {
  const prefix = normalizedPath(base);
  const path = normalizedPath(pathname);
  const localPath =
    prefix === '/'
      ? path
      : path === prefix
        ? '/'
        : path.startsWith(`${prefix}/`)
          ? path.slice(prefix.length)
          : path;

  return (
    localPath === '/404' ||
    localPath === '/404.html' ||
    /^\/(?:private|drafts)(?:\/|$)/.test(localPath) ||
    (siteConfig.unlistedPaths?.some(
      (entry) => normalizedPath(entry) === localPath,
    ) ??
      false)
  );
}

export function absoluteSiteUrl(
  site: URL | undefined,
  pathname: string,
): string | undefined {
  if (
    !site ||
    !['http:', 'https:'].includes(site.protocol) ||
    !pathname.startsWith('/')
  ) {
    return undefined;
  }

  const url = new URL(site.origin);
  url.pathname = pathname.split(/[?#]/, 1)[0].replace(/\/{2,}/g, '/');
  return url.href;
}

function localPath(value: string): boolean {
  return (
    /^\/(?!\/)[^\s?#\\]*$/.test(value) &&
    !value.split('/').some((segment) => /^(?:\.|%2e){1,2}$/i.test(segment))
  );
}

function noindexRobots(value: string | undefined): string {
  const directives = (value ?? '')
    .split(',')
    .map((directive) => directive.trim())
    .filter(Boolean);
  return [
    'noindex',
    ...directives.filter(
      (directive) => !/^(index|noindex|all)$/i.test(directive),
    ),
  ].join(', ');
}

export function hasNoindex(robots?: string): boolean {
  return /(?:^|,)\s*(?:noindex|none)\s*(?:,|$)/i.test(robots ?? '');
}

export function resolvePageMetadata(
  metadata: PageMetadata,
  { site, pathname, base }: { site?: URL; pathname: string; base: string },
  isPublicImage: (path: string) => boolean,
) {
  const pageTitle = metadata.title?.trim();
  const title = pageTitle
    ? `${pageTitle} | ${siteConfig.name}`
    : siteConfig.name;
  const description = metadata.description?.trim() || siteConfig.description;
  const prefix = base.replace(/\/$/, '');
  const robots = isUnlistedRoute(pathname, base)
    ? noindexRobots(metadata.robots)
    : metadata.robots?.trim();
  const noindex = hasNoindex(robots);
  const canonicalPath =
    typeof metadata.canonical === 'string' && localPath(metadata.canonical)
      ? `${prefix}${metadata.canonical}`
      : pathname;
  const canonical =
    metadata.canonical === false || noindex
      ? undefined
      : absoluteSiteUrl(site, canonicalPath);

  const resolveImage = (path?: string) =>
    site && path && localPath(path) && isPublicImage(path)
      ? absoluteSiteUrl(site, `${prefix}${path}`)
      : undefined;
  const image =
    resolveImage(metadata.openGraph?.image) ??
    resolveImage(siteConfig.socialImage);
  const twitterImage = resolveImage(metadata.twitter?.image) ?? image;
  const openGraph = {
    title: metadata.openGraph?.title?.trim() || title,
    description: metadata.openGraph?.description?.trim() || description,
    type: metadata.openGraph?.type ?? 'website',
    image,
  };

  return {
    title,
    description,
    canonical,
    robots,
    openGraph,
    twitter: {
      title: metadata.twitter?.title?.trim() || title,
      description: metadata.twitter?.description?.trim() || description,
      card:
        metadata.twitter?.card ??
        (twitterImage ? 'summary_large_image' : 'summary'),
      image: twitterImage,
    },
  };
}
