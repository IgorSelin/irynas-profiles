'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { PhoneIcon, PHONE } from './icons';
import type { Lang } from '@/lib/i18n';

const TEXT = {
  uk: {
    photoAlt: 'Світанок над дахами Львова з куполом Оперного театру',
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
    photoAlt: 'Świt nad dachami Lwowa z kopułą Opery Lwowskiej',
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
  const sectionRef = useRef<HTMLElement>(null);

  // The entrance plays in CSS so the headline is never hidden waiting for JS; GSAP only adds the scroll depth
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.to('[data-hero-photo]', {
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
    <section
      ref={sectionRef}
      data-nav-dark
      className="flex min-h-[100svh] flex-col bg-night px-2 pb-2 pt-16 md:px-4 md:pb-4 md:pt-20"
    >
      <div className="relative flex flex-1 animate-lens-open flex-col overflow-hidden rounded-[28px] bg-azure-900">
        {/* Phones get their own upright crop with the Opera dome above the headline; wider screens show the skyline */}
        <picture>
          <source
            media="(min-width: 640px)"
            srcSet="/images/hero-sunrise-1600.webp 1600w, /images/hero-sunrise-2560.webp 2560w"
            sizes="(min-aspect-ratio: 3/2) 100vw, 150vh"
          />
          <img
            data-hero-photo
            src="/images/hero-sunrise-phone.webp"
            alt={t.photoAlt}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full origin-top object-cover object-left-top sm:object-[0%_80%]"
          />
        </picture>
        <div className="hero-shade absolute inset-0" />

        <div
          data-hero-copy
          className="relative z-10 mt-auto grid gap-10 p-6 pt-32 text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] sm:p-10 lg:grid-cols-12 lg:items-end lg:gap-12 lg:p-14"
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
                className="inline-flex items-center rounded-full bg-gold-400 px-7 py-4 text-base font-semibold text-night transition-colors hover:bg-gold-300 lg:px-6"
              >
                {t.chooseTour}
              </a>
              <a
                href={`tel:${PHONE}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-white/10 lg:px-5"
              >
                <PhoneIcon className="h-4 w-4" />
                {t.call}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
