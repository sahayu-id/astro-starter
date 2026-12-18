const publicImages = import.meta.glob(
  '/public/**/*.{png,jpg,jpeg,webp,avif,gif}',
  {
    query: '?url',
    import: 'default',
  },
);

export function isPublicImage(path: string): boolean {
  return Object.hasOwn(publicImages, `/public${path}`);
}
