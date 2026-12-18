export interface SiteLink {
  label: string;
  href: string;
}

export const themePreferences = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof themePreferences)[number];

export const searchEnabled = true;

export const sitePaths = {
  home: '/',
  about: '/about/',
  example: '/example/',
  blog: '/blog/',
  search: '/search/',
} as const;

export interface SiteConfig {
  name: string;
  description: string;
  url: string | null;
  socialImage?: `/${string}`;
  unlistedPaths?: readonly `/${string}`[];
  language: string;
  defaultTheme: ThemePreference;
  navigation: readonly SiteLink[];
  footer: {
    copyrightHolder: string;
    navigation?: readonly SiteLink[];
    socialLinks?: readonly SiteLink[];
  };
}

export const siteConfig: SiteConfig = {
  name: 'Astro Starter',
  description: 'A static foundation for your next website.',
  url: null,
  unlistedPaths: [sitePaths.search],
  language: 'en',
  defaultTheme: 'system',
  navigation: [
    { label: 'Home', href: sitePaths.home },
    { label: 'About', href: sitePaths.about },
    { label: 'Example', href: sitePaths.example },
    { label: 'Blog', href: sitePaths.blog },
    ...(searchEnabled ? [{ label: 'Search', href: sitePaths.search }] : []),
  ],
  footer: {
    copyrightHolder: 'sahayu-id',
  },
};
