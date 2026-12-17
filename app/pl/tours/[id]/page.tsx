// cspell:disable -- Polish-language page
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TourDetail from '@/components/TourDetail';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import { getPolishTours } from '@/lib/content';
import { languageAlternates } from '@/lib/i18n';
import { getReviews } from '@/lib/serverReviews';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

async function getTour(slug: string) {
  const tours = await getPolishTours();
  return tours.find((tour) => tour.slug === slug);
}

export async function generateStaticParams() {
  const tours = await getPolishTours();
  return tours.map((tour) => ({ id: tour.slug }));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const tour = await getTour(params.id);
  if (!tour) return { title: 'Nie znaleziono wycieczki' };

  const url = `${SITE_URL}/pl/tours/${tour.slug}`;
  const title = `${tour.title} | Wycieczka po polsku | Iryna Krasicka`;
  const description = `${tour.description.substring(0, 140)}... Czas trwania: ${tour.duration}.`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(`/tours/${tour.slug}`),
    },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      locale: 'pl_PL',
      images: [{ url: `${SITE_URL}${tour.image}`, width: 1200, height: 630, alt: tour.title }],
    },
  };
}

export default async function PolishTourPage({ params }: { params: { id: string } }) {
  const tour = await getTour(params.id);
  if (!tour) notFound();

  const reviews = await getReviews(tour.id);
  const url = `${SITE_URL}/pl/tours/${tour.slug}`;
  const price = tour.price?.match(/(\d+)/)?.[1];

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.title,
    description: tour.description,
    image: `${SITE_URL}${tour.image}`,
    url,
    inLanguage: 'pl',
    provider: {
      '@type': 'Person',
      name: 'Iryna Krasicka',
      jobTitle: 'Przewodniczka po Lwowie',
      telephone: '+380975383348',
    },
    location: { '@type': 'City', name: 'Lwów', addressCountry: 'UA' },
    ...(price && {
      offers: { '@type': 'Offer', price, priceCurrency: 'UAH', availability: 'https://schema.org/InStock', url },
    }),
    itinerary: tour.highlights?.map((highlight) => ({ '@type': 'TouristDestination', name: highlight })),
    keywords: tour.tags?.join(', '),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <main lang="pl" className="min-h-screen">
        <Navbar />
        <div className="pt-16 md:pt-20">
          <div className="container mx-auto px-4 py-6">
            <Breadcrumbs
              items={[
                { label: 'Strona główna', href: '/pl' },
                { label: 'Wycieczki', href: '/pl/tours' },
                { label: tour.title, href: `/pl/tours/${tour.slug}` },
              ]}
            />
          </div>
          <TourDetail tour={tour} initialReviews={reviews} lang="pl" />
        </div>
        <Footer lang="pl" />
      </main>
    </>
  );
}
