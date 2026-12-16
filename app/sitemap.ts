import { getReviews } from '@/lib/serverReviews';
import { MetadataRoute } from 'next';
import { getBlogPosts, getTours } from '@/lib/content';

// Rebuilt hourly, like the review cache, so a new review or reply shows up here without a redeploy
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com').replace(/\/+$/, '');

  const [tours, blogPosts, siteReviews] = await Promise.all([getTours(), getBlogPosts(), getReviews()]);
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
  ];
}

function newestDate(dates: (string | undefined)[]): Date | undefined {
  const times = dates.map((date) => (date ? Date.parse(date) : NaN)).filter((time) => !Number.isNaN(time));
  return times.length ? new Date(Math.max(...times)) : undefined;
}

const lastModified = (date: Date | undefined) => (date ? { lastModified: date } : {});
