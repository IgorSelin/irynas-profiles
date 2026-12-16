// cspell:disable -- Polish-language page
import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Tours from '@/components/Tours';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPolishTours } from '@/lib/content';
import { languageAlternates } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';

const title = 'Przewodnik po Lwowie po polsku | Iryna Krasicka | Wycieczki po Lwowie';
const description =
  'Iryna Krasicka, przewodniczka po Lwowie. Autorskie wycieczki po polsku: historyczne centrum, Cmentarz Łyczakowski, legendy, polski Lwów, zamki i wyjazdy w Karpaty.';

export const metadata: Metadata = {
  title,
  description,
  keywords:
    'przewodnik po Lwowie, przewodnik Lwów po polsku, wycieczki po Lwowie, zwiedzanie Lwowa z przewodnikiem, Cmentarz Łyczakowski, Iryna Krasicka',
  alternates: {
    canonical: `${SITE_URL}/pl`,
    languages: languageAlternates('/'),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/pl`,
    type: 'website',
    locale: 'pl_PL',
    siteName: 'Wycieczki po Lwowie z Iryną Krasicką',
    images: [{ url: `${SITE_URL}/images/guide-photo.webp`, width: 1200, height: 630, alt: 'Iryna Krasicka' }],
  },
};

export const revalidate = 3600;

export default async function PolishHome() {
  const tours = await getPolishTours();

  return (
    <main lang="pl" className="min-h-screen overflow-x-clip">
      <Navbar />
      <Hero lang="pl" />
      <About lang="pl" />
      <Tours tours={tours} initialCount={9} lang="pl" />
      <Contact lang="pl" />
      <Footer lang="pl" />
    </main>
  );
}
