// cspell:disable -- Polish-language page
import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Tours from '@/components/Tours';
import Footer from '@/components/Footer';
import { getPolishTours } from '@/lib/content';
import { languageAlternates } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

const title = 'Wycieczki po Lwowie po polsku | Iryna Krasicka';
const description =
  'Autorskie wycieczki po Lwowie po polsku z przewodniczką Iryną Krasicką: Stare Miasto, legendy, Cmentarz Łyczakowski, kawa i czekolada, zamki i wyjazdy do Polski.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/pl/tours`,
    languages: languageAlternates('/tours'),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/pl/tours`,
    type: 'website',
    locale: 'pl_PL',
    images: [{ url: `${SITE_URL}/images/guide-photo.webp`, width: 1200, height: 630, alt: 'Iryna Krasicka' }],
  },
};

export default async function PolishToursPage() {
  const tours = await getPolishTours();

  return (
    <main lang="pl" className="min-h-screen">
      <Navbar />
      <div className="pt-16 md:pt-20">
        <Tours tours={tours} isPageTitle lang="pl" />
      </div>
      <Footer lang="pl" />
    </main>
  );
}
