/** What a book cover may be, and how big. Checked from the file's bytes, not its name. */
export const COVER_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MiB

/** Every upload gets a new key, so browsers and proxies may cache it forever. */
export const COVER_CACHE_CONTROL = 'public, max-age=31536000, immutable';
