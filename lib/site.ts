// Production origin without a trailing slash, so `${SITE_URL}/path` never becomes `https://...//path`
// (canonical links and structured data with `//` point search engines and AI crawlers at the wrong URL).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com').replace(/\/+$/, '');
