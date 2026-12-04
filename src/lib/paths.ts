/** Prefix a /public path with the configured base path (GitHub Pages project sites). */
export const withBase = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
