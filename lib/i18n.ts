import { SITE_URL } from './site';

export type Lang = 'uk' | 'pl';

// The Ukrainian site lives at the root; the Polish one mirrors its paths under /pl.
export function localePath(lang: Lang, path: string) {
  if (lang === 'uk') return path;
  return path === '/' ? '/pl' : `/pl${path}`;
}

const POLISH_PATHS = /^\/(tours(\/[^/]+)?)?$/;

// Where the language switch leads: the same page in the other language, or its home page when there is none.
export function otherLanguagePath(pathname: string) {
  if (pathname === '/pl' || pathname.startsWith('/pl/')) return pathname.slice(3) || '/';
  return POLISH_PATHS.test(pathname) ? localePath('pl', pathname) : '/pl';
}

// hreflang links for a page that exists in both languages; `path` is the Ukrainian path. Ukrainian is the default.
export function languageAlternates(path: string) {
  const uk = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  return { uk, pl: `${SITE_URL}${localePath('pl', path)}`, 'x-default': uk };
}
