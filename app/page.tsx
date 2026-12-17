import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Reviews from '@/components/Reviews';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getTours } from '@/lib/content';
import { getReviews } from '@/lib/serverReviews';
import { languageAlternates } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

const About = dynamic(() => import('@/components/About'), {
  loading: () => <div className="h-96 w-full animate-pulse bg-stone" />,
});
const WhyChoose = dynamic(() => import('@/components/WhyChoose'), {
  loading: () => <div className="h-96 w-full animate-pulse bg-stone" />,
});
const Tours = dynamic(() => import('@/components/Tours'), {
  loading: () => <div className="h-96 w-full animate-pulse bg-stone" />,
});
const HowItWorks = dynamic(() => import('@/components/HowItWorks'), {
  loading: () => <div className="h-96 w-full animate-pulse bg-stone" />,
});
const LvivHistory = dynamic(() => import('@/components/LvivHistory'), {
  loading: () => <div className="h-96 w-full animate-pulse bg-stone" />,
});
const FAQ = dynamic(() => import('@/components/FAQ'), {
  loading: () => <div className="h-96 w-full animate-pulse bg-stone" />,
});

// A page's alternates replace the layout's, so the RSS link is repeated here next to the Polish version
export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,
    languages: languageAlternates('/'),
    types: { 'application/rss+xml': `${SITE_URL}/feed.xml` },
  },
};

// Re-render hourly so new reviews and replies reach the HTML that crawlers read
export const revalidate = 3600;

export default async function Home() {
  const [tours, reviews] = await Promise.all([getTours(), getReviews()]);

  return (
    <main className="min-h-screen overflow-x-clip">
      <Navbar />
      <Hero />
      <About />
      <WhyChoose />
      <Tours tours={tours} initialCount={9} />
      <HowItWorks />
      <LvivHistory />
      <Reviews initialReviews={reviews} limit={10} />
      <FAQ />
      <Contact />
      <Footer />
    </main>
  );
}
