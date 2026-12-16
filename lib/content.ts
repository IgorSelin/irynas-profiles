import { cache } from 'react';
import { createReader } from '@keystatic/core/reader';
import Markdoc, { type Node } from '@markdoc/markdoc';
import keystaticConfig from '@/keystatic.config';
import { BlogPost, Tour } from '@/lib/types';

const reader = createReader(process.cwd(), keystaticConfig);

const WORDS_PER_MINUTE = 180;

function renderMarkdoc(node: Node) {
  const article = Markdoc.transform(node);
  const children = Markdoc.Tag.isTag(article) ? article.children : [article];
  return Markdoc.renderers.html(children);
}

function readTime(html: string) {
  const words = html
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))} хв`;
}

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  const entries = await reader.collections.posts.all({ resolveLinkedFiles: true });

  return entries
    .map(({ slug, entry }) => {
      const content = renderMarkdoc(entry.content.node);
      return {
        slug,
        title: entry.title,
        description: entry.description,
        content,
        date: entry.date ?? '',
        readTime: readTime(content),
        image: entry.image ?? undefined,
        imageAlt: entry.imageAlt || undefined,
        imageCaption: entry.imageCaption || undefined,
        keywords: entry.keywords || undefined,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
});

export async function getBlogPost(slug: string) {
  const posts = await getBlogPosts();
  return posts.find((post) => post.slug === slug);
}

export const getTours = cache(async (): Promise<Tour[]> => {
  const entries = await reader.collections.tours.all();

  return entries
    .sort((a, b) => (a.entry.order ?? 0) - (b.entry.order ?? 0) || a.entry.title.localeCompare(b.entry.title, 'uk'))
    .map(({ slug, entry }) => ({
      // Reviews in Firestore reference the old numeric ids, so keep them where they exist.
      id: entry.reviewsId || slug,
      slug,
      title: entry.title,
      description: entry.description,
      duration: entry.duration,
      image: entry.image,
      price: entry.price || undefined,
      languages: [...entry.languages],
      highlights: [...entry.highlights],
      type: entry.type === 'none' ? undefined : entry.type,
      tags: [...entry.tags],
    }));
});

// cspell:disable
const POLISH_LANGUAGES: Record<string, string> = {
  українська: 'ukraiński',
  польська: 'polski',
  англійська: 'angielski',
};
// cspell:enable

function polishLanguages(languages: readonly string[]) {
  return languages
    .flatMap((value) => value.toLowerCase().split(/[\s,]+/))
    .map((word) => POLISH_LANGUAGES[word])
    .filter((word): word is string => Boolean(word));
}

// Tours with a Polish title and description in Keystatic; the rest stay Ukrainian-only.
export const getPolishTours = cache(async (): Promise<Tour[]> => {
  const entries = await reader.collections.tours.all();

  return entries
    .filter(({ entry }) => entry.pl.title.trim() && entry.pl.description.trim())
    .sort((a, b) => {
      const order = (a.entry.order ?? 0) - (b.entry.order ?? 0);
      return order || a.entry.pl.title.localeCompare(b.entry.pl.title, 'pl');
    })
    .map(({ slug, entry }) => ({
      id: entry.reviewsId || slug,
      slug,
      title: entry.pl.title,
      description: entry.pl.description,
      duration: entry.pl.duration || entry.duration,
      image: entry.image,
      price: entry.pl.price || undefined,
      languages: polishLanguages(entry.languages),
      highlights: [...entry.pl.highlights],
      type: entry.type === 'none' ? undefined : entry.type,
      tags: [...entry.pl.tags],
    }));
});

export type MarketingSettings = {
  metaPixelId?: string;
  tiktokPixelId?: string;
  googleTagId?: string;
  gtmId?: string;
};

// IDs end up inside inline <script> tags, so only accept the exact formats the editor validates.
const ID_FORMATS: Record<keyof MarketingSettings, RegExp> = {
  metaPixelId: /^\d{8,20}$/,
  tiktokPixelId: /^[A-Z0-9]{10,30}$/,
  googleTagId: /^(G|AW)-[A-Z0-9]{4,20}$/,
  gtmId: /^GTM-[A-Z0-9]{4,12}$/,
};

function validId(key: keyof MarketingSettings, value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed && ID_FORMATS[key].test(trimmed) ? trimmed : undefined;
}

export const getMarketingSettings = cache(async (): Promise<MarketingSettings> => {
  const settings = await reader.singletons.marketing.read();

  return {
    metaPixelId: validId('metaPixelId', settings?.metaPixelId),
    tiktokPixelId: validId('tiktokPixelId', settings?.tiktokPixelId),
    // Fall back to the env vars that were used before these settings existed
    googleTagId: validId('googleTagId', settings?.googleTagId || process.env.NEXT_PUBLIC_GA_ID),
    gtmId: validId('gtmId', settings?.gtmId || process.env.NEXT_PUBLIC_GTM_ID),
  };
});
