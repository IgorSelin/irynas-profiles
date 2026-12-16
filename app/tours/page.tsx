import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Tours from '@/components/Tours';
import Footer from '@/components/Footer';
import { getTours } from '@/lib/content';
import { languageAlternates } from '@/lib/i18n';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com';

export const metadata: Metadata = {
  title: 'Екскурсії по Львову з Іриною Красіцькою | Доступні тури та маршрути',
  description:
    'Ознайомтесь з авторськими екскурсіями по Львову від Ірини Красіцької. Історичний центр, легенди, кавовий Львів та архітектурні перлини.',
  keywords:
    'Ірина Красіцька, авторські екскурсії Львів, тури Львів, маршрути Львів, історичний центр Львова, кавовий Львів',
  alternates: {
    languages: languageAlternates('/tours'),
    canonical: `${baseUrl}/tours`,
  },
  openGraph: {
    title: 'Екскурсії по Львову з Іриною Красіцькою | Доступні тури та маршрути',
    description:
      'Ознайомтесь з авторськими екскурсіями по Львову від Ірини Красіцької. Історичний центр, легенди, кавовий Львів та архітектурні перлини.',
    url: `${baseUrl}/tours`,
    type: 'website',
    images: [
      {
        url: `${baseUrl}/images/guide-photo.webp`,
        width: 1200,
        height: 630,
        alt: 'Екскурсії по Львову з Іриною Красіцькою',
      },
    ],
  },
};

export default async function ToursPage() {
  const tours = await getTours();

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="pt-16 md:pt-20">
        <Tours tours={tours} isPageTitle />
      </div>
      <Footer />
    </main>
  );
}
