/**
 * Публичный адрес сайта. На GitHub Pages проект живёт в подпапке
 * /<repo>/, поэтому в workflow сборки передаётся NEXT_PUBLIC_SITE_URL
 * (например, https://user.github.io/sloy-confectionery).
 * Значение по умолчанию — текущий адрес демо на GitHub Pages.
 */
const FALLBACK_SITE_URL = "https://saufu66-maker.github.io/sloy-confectionery";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.PAGES_BASE_PATH
    ? `https://saufu66-maker.github.io${process.env.PAGES_BASE_PATH}`
    : FALLBACK_SITE_URL)
).replace(/\/+$/, "");

/** Абсолютный URL для canonical и Open Graph. */
export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
