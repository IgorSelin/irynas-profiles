'use client';

import { useEffect, useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { PhoneIcon, PHONE } from './icons';
import type { Lang } from '@/lib/i18n';

const TEXT = {
  uk: {
    schemaName: 'Екскурсії по Львову з Іриною Красіцькою',
    schemaDescription:
      'Професійний екскурсовод у Львові Ірина Красіцька. Авторські екскурсії по історичному центру Львова.',
    titleStart: 'Екскурсії з',
    titleName: 'Іриною Красіцькою',
    subtitle: 'Професійний екскурсовод у Львові',
    lead: 'Не стандартна екскурсія, а розуміння міста.',
    body: 'Я показую Львів через деталі, які більшість не помічає, і пояснюю їхній сенс простою мовою. Історія без сухих дат — через людей і сенси.',
    chooseTour: 'Обрати екскурсію',
    call: 'Подзвонити',
  },
  // cspell:disable
  pl: {
    schemaName: 'Wycieczki po Lwowie z Iryną Krasicką',
    schemaDescription: 'Iryna Krasicka, przewodniczka po Lwowie. Autorskie wycieczki po historycznym centrum Lwowa.',
    titleStart: 'Lwów z',
    titleName: 'Iryną Krasicką',
    subtitle: 'Przewodniczka po Lwowie mówiąca po polsku',
    lead: 'Nie zwykła wycieczka, ale zrozumienie miasta.',
    body: 'Pokazuję Lwów przez detale, których większość nie zauważa, i prostym językiem wyjaśniam ich sens. Historia bez suchych dat, opowiedziana przez ludzi i ich losy.',
    chooseTour: 'Wybierz wycieczkę',
    call: 'Zadzwoń',
  },
  // cspell:enable
};

export default function Hero({ lang = 'uk' }: { lang?: Lang }) {
  const t = TEXT[lang];
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://krasitskatours.com';
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // iOS Low Power Mode (and some data-saver modes) block muted autoplay; a tap anywhere lets the video start
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const start = () => {
      video.play().catch(() => {});
    };
    video.play().catch(() => {
      window.addEventListener('touchend', start, { once: true, passive: true });
      window.addEventListener('click', start, { once: true });
    });
    return () => {
      window.removeEventListener('touchend', start);
      window.removeEventListener('click', start);
    };
  }, []);

  const videoSchema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: t.schemaName,
    description: t.schemaDescription,
    inLanguage: lang,
    thumbnailUrl: `${baseUrl}/images/guide-photo.webp`,
    uploadDate: '2026-01-11',
    contentUrl: `${baseUrl}/videos/hero-video.mp4`,
    embedUrl: `${baseUrl}`,
    duration: 'PT30S',
  };

  // The entrance plays in CSS so the headline is never hidden waiting for JS; GSAP only adds the scroll depth
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.to('[data-hero-video]', {
          yPercent: 14,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('[data-hero-copy]', {
          y: -60,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(videoSchema),
        }}
      />
      <section
        ref={sectionRef}
        data-nav-dark
        className="flex min-h-[100svh] flex-col bg-night px-2 pb-2 pt-16 md:px-4 md:pb-4 md:pt-20"
      >
        <div className="relative flex flex-1 animate-lens-open flex-col overflow-hidden rounded-[28px] bg-azure-900">
          <video
            ref={videoRef}
            data-hero-video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            className="absolute inset-0 h-full w-full origin-top object-cover [filter:contrast(1.15)_saturate(1.35)_brightness(1.05)]"
          >
            <source src="/videos/lviv_opernyy.webm" type="video/webm" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 via-45% to-black/10 lg:from-black/75 lg:via-black/35 lg:via-35% lg:to-transparent lg:to-70%" />

          <div
            data-hero-copy
            className="hero-scrim relative z-10 mt-auto grid gap-10 p-6 pt-32 text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] sm:p-10 lg:grid-cols-12 lg:items-end lg:gap-12 lg:p-14"
          >
            <h1 className="font-semibold leading-[0.98] tracking-[-0.035em] [font-size:clamp(2.6rem,7.4vw,7rem)] lg:col-span-8">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="block animate-line-up [animation-delay:350ms]">{t.titleStart}</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="block animate-line-up [animation-delay:470ms]">{t.titleName}</span>
              </span>
            </h1>

            <div className="animate-fade-in [animation-delay:800ms] lg:col-span-4 lg:pb-3">
              <h2 className="mb-4 text-lg font-medium text-gold-200 md:text-xl">{t.subtitle}</h2>
              <p className="mb-8 max-w-md text-[17px] leading-relaxed text-white/95">
                <strong className="font-semibold text-white">{t.lead}</strong> {t.body}
              </p>
              <div className="flex flex-wrap gap-3 [text-shadow:none]">
                <a
                  href="#tours"
                  className="inline-flex items-center rounded-full bg-gold-400 px-7 py-4 text-base font-semibold text-night transition-colors hover:bg-gold-300"
                >
                  {t.chooseTour}
                </a>
                <a
                  href={`tel:${PHONE}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <PhoneIcon className="h-4 w-4" />
                  {t.call}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
