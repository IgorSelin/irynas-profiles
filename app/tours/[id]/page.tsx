import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TourDetail from '@/components/TourDetail';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import { getTours } from '@/lib/content';
import { getReviews } from '@/lib/serverReviews';
import { languageAlternates } from '@/lib/i18n';

// Re-render hourly so new reviews and replies reach the HTML that crawlers read
export const revalidate = 3600;

async function getTour(slugOrId: string) {
  const tours = await getTours();
  return tours.find((t) => t.slug === slugOrId || t.id === slugOrId);
}

export async function generateStaticParams() {
  const tours = await getTours();
  return tours.map((tour) => ({ id: tour.slug }));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const tour = await getTour(params.id);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com';

  if (!tour) {
    return {
      title: 'Тур не знайдено',
    };
  }

  const tourUrl = `${baseUrl}/tours/${tour.slug}`;

  const tourDescription = `${tour.description.substring(0, 120)}... Авторська екскурсія від Ірини Красіцької. Тривалість: ${tour.duration}. Ціна: ${tour.price}. Замовити екскурсію зараз!`;

  return {
    title: `${tour.title} | Ірина Красіцька | Екскурсії по Львову`,
    description: tourDescription,
    keywords: `${tour.title}, екскурсія Львів, ${tour.tags?.join(', ') || ''}, Ірина Красіцька`,
    alternates: {
      languages: languageAlternates(`/tours/${tour.slug}`),
      canonical: tourUrl,
    },
    openGraph: {
      title: `${tour.title} | Ірина Красіцька | Екскурсії по Львову`,
      description: tourDescription,
      url: tourUrl,
      type: 'website',
      siteName: 'Ірина Красіцька - Екскурсовод у Львові',
      images: [
        {
          url: `${baseUrl}${tour.image}`,
          width: 1200,
          height: 630,
          alt: tour.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${tour.title} | Ірина Красіцька`,
      description: tourDescription,
      images: [`${baseUrl}${tour.image}`],
    },
  };
}

export default async function TourPage({ params }: { params: { id: string } }) {
  const tour = await getTour(params.id);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com';

  if (!tour) {
    notFound();
  }

  const reviews = await getReviews(tour.id);

  const priceMatch = tour.price?.match(/(\d+)/);
  const priceValue = priceMatch ? priceMatch[1] : '200';

  const durationMatch = tour.duration?.match(/(\d+)/);
  const durationHours = durationMatch ? durationMatch[1] : '2';

  const tourUrl = `${baseUrl}/tours/${tour.slug}`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.title,
    description: tour.description,
    image: {
      '@type': 'ImageObject',
      url: `${baseUrl}${tour.image}`,
      width: 1200,
      height: 630,
    },
    url: tourUrl,
    provider: {
      '@type': 'Person',
      name: 'Ірина Красіцька',
      jobTitle: 'Екскурсовод у Львові',
      telephone: '+380975383348',
      email: 'krasiraira@gmail.com',
    },
    location: {
      '@type': 'City',
      name: 'Львів',
      addressCountry: 'UA',
    },
    offers: {
      '@type': 'Offer',
      price: priceValue,
      priceCurrency: 'UAH',
      availability: 'https://schema.org/InStock',
      url: tourUrl,
      validFrom: new Date().toISOString(),
    },
    duration: `PT${durationHours}H`,
    itinerary: tour.highlights?.map((highlight) => ({
      '@type': 'TouristDestination',
      name: highlight,
    })),
    keywords: tour.tags?.join(', '),
    inLanguage: tour.languages || ['uk', 'pl'],
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': tourUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <main className="min-h-screen">
        <Navbar />
        <div className="pt-16 md:pt-20">
          <div className="container mx-auto px-4 py-6">
            <Breadcrumbs
              items={[
                { label: 'Головна', href: '/' },
                { label: 'Екскурсії', href: '/tours' },
                { label: tour.title, href: `/tours/${tour.slug}` },
              ]}
            />
          </div>
          <TourDetail tour={tour} initialReviews={reviews} />
        </div>
        <Footer />
      </main>
    </>
  );
}
