import { getReviews } from '@/lib/serverReviews';
import { MetadataRoute } from 'next';
import { getBlogPosts, getPolishTours, getTours } from '@/lib/content';
import { languageAlternates } from '@/lib/i18n';

// Rebuilt hourly, like the review cache, so a new review or reply shows up here without a redeploy
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com').replace(/\/+$/, '');

  const [tours, blogPosts, siteReviews, polishTours] = await Promise.all([
    getTours(),
    getBlogPosts(),
    getReviews(),
    getPolishTours(),
  ]);
  const tourReviews = await Promise.all(tours.map((tour) => getReviews(tour.id)));

  // Only real dates: when a page's own content last changed (a review, a reply, a post). Pages whose
  // content has no date get none, since a made-up date teaches search engines to ignore all dates.
  const latestReviewDate = newestDate(siteReviews.flatMap((review) => [review.date, review.reply?.date]));
  const latestPostDate = newestDate(blogPosts.map((post) => post.date));

  const tourPages = tours.map((tour, index) => ({
    url: `${baseUrl}/tours/${tour.slug}`,
    ...lastModified(newestDate(tourReviews[index].flatMap((review) => [review.date, review.reply?.date]))),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Each Polish page lists both language versions, so search engines pair /pl/... with its Ukrainian original
  const polishPages = [
    { path: '/', changeFrequency: 'weekly' as const, priority: 0.8 },
    { path: '/tours', changeFrequency: 'weekly' as const, priority: 0.7 },
    ...polishTours.map((tour) => ({
      path: `/tours/${tour.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ].map(({ path, ...rest }) => {
    const languages = languageAlternates(path);
    return { url: languages.pl, alternates: { languages: { uk: languages.uk, pl: languages.pl } }, ...rest };
  });

  const blogPages = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      ...lastModified(latestReviewDate),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tours`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/gallery`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/reviews`,
      ...lastModified(latestReviewDate),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog`,
      ...lastModified(latestPostDate),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/lviv-center`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/old-town`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    ...blogPages,
    ...tourPages,
    ...polishPages,
  ];
}

function newestDate(dates: (string | undefined)[]): Date | undefined {
  const times = dates.map((date) => (date ? Date.parse(date) : NaN)).filter((time) => !Number.isNaN(time));
  return times.length ? new Date(Math.max(...times)) : undefined;
}

const lastModified = (date: Date | undefined) => (date ? { lastModified: date } : {});
