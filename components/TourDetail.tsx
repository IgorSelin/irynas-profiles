'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import ImageWithSkeleton from './ImageWithSkeleton';
import Link from 'next/link';
import { Tour } from '@/lib/types';
import { useEffect, useState, useCallback } from 'react';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import { Review } from '@/lib/types';
import { localePath, type Lang } from '@/lib/i18n';

interface TourDetailProps {
  tour: Tour;
  // Server-rendered list (may be up to an hour old); refreshed from the API after mount
  initialReviews: Review[];
  lang?: Lang;
}

const TEXT = {
  uk: {
    back: 'Назад до всіх екскурсій',
    duration: 'Тривалість',
    price: 'Ціна',
    languages: 'Мови',
    groupType: 'Тип групи',
    types: { both: 'Індивідуальна / Корпоративна', corporate: 'Корпоративна', individual: 'Індивідуальна' },
    highlights: 'Що ви побачите:',
    bring: 'Що взяти з собою:',
    bringList: [
      'Зручне взуття для пішої прогулянки',
      'Вода (особливо влітку)',
      'Фотоапарат або телефон для фотографій',
      'Головний убір та сонцезахисні окуляри (влітку)',
    ],
    meeting: 'Як дістатися:',
    meetingIntro: 'Місце зустрічі обговорюється індивідуально при бронюванні. Зазвичай це центральні точки міста:',
    meetingPoints: [
      'Площа Ринок (центр історичного міста)',
      'Оперний театр (проспект Свободи)',
      'Ваш готель (для автобусних екскурсій)',
    ],
    book: 'Замовити екскурсію',
    reviewsTitle: 'Відгуки про цю екскурсію',
    reviewsCount: (n: number) => `${n} ${n === 1 ? 'відгук' : n < 5 ? 'відгуки' : 'відгуків'}`,
    noReviews: 'Поки що немає відгуків про цю екскурсію. Будьте першим!',
    reviewsNote: '',
  },
  // cspell:disable
  pl: {
    back: 'Wróć do wszystkich wycieczek',
    duration: 'Czas trwania',
    price: 'Cena',
    languages: 'Języki',
    groupType: 'Rodzaj grupy',
    types: { both: 'Indywidualna / firmowa', corporate: 'Firmowa', individual: 'Indywidualna' },
    highlights: 'Co zobaczycie:',
    bring: 'Co zabrać ze sobą:',
    bringList: [
      'Wygodne buty do chodzenia',
      'Wodę (zwłaszcza latem)',
      'Aparat albo telefon do zdjęć',
      'Nakrycie głowy i okulary przeciwsłoneczne (latem)',
    ],
    meeting: 'Miejsce spotkania:',
    meetingIntro: 'Miejsce spotkania ustalamy indywidualnie przy rezerwacji. Zwykle to punkty w centrum miasta:',
    meetingPoints: [
      'Rynek (centrum historycznego miasta)',
      'Teatr Opery (Prospekt Swobody)',
      'Wasz hotel (przy wycieczkach autokarowych)',
    ],
    book: 'Zarezerwuj wycieczkę',
    reviewsTitle: 'Opinie o tej wycieczce',
    reviewsCount: (n: number) => {
      const lastTwo = n % 100;
      const last = n % 10;
      const word = n === 1 ? 'opinia' : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'opinie' : 'opinii';
      return `${n} ${word}`;
    },
    noReviews: 'Ta wycieczka nie ma jeszcze opinii.',
    reviewsNote: 'Większość opinii goście napisali po ukraińsku, pokazujemy je w oryginale.',
  },
  // cspell:enable
};

export default function TourDetail({ tour, initialReviews, lang = 'uk' }: TourDetailProps) {
  const t = TEXT[lang];
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  const fetchReviews = useCallback(async () => {
    try {
      const response = await fetch(`/api/reviews?tourId=${tour.id}`, {
        cache: 'no-store',
      });
      if (!response.ok) return;
      const data = await response.json();
      setReviews(data.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  }, [tour.id]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return (
    <section className="min-h-screen bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <Link
            href={localePath(lang, '/tours')}
            className="inline-flex items-center font-semibold text-azure-600 transition-colors hover:text-azure-700"
          >
            <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t.back}
          </Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 overflow-hidden rounded-lg bg-white shadow-xl"
        >
          <div className="relative h-96 md:h-[500px]">
            <ImageWithSkeleton src={tour.image} alt={tour.title} fill className="object-cover" priority />
          </div>
          <div className="p-8 md:p-12">
            <h1 className="mb-6 text-4xl font-bold text-gray-900 md:text-5xl">{tour.title}</h1>
            <p className="mb-8 text-xl leading-relaxed text-gray-700">{tour.description}</p>

            <div className="mb-8 grid gap-6 md:grid-cols-3">
              <div className="flex items-center text-azure-600">
                <svg className="mr-3 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="text-sm text-gray-600">{t.duration}</p>
                  <p className="text-lg font-semibold">{tour.duration}</p>
                </div>
              </div>
              {tour.price && (
                <div className="flex items-center text-green-700">
                  <svg className="mr-3 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm text-gray-600">{t.price}</p>
                    <p className="text-lg font-semibold">{tour.price}</p>
                  </div>
                </div>
              )}
              {tour.languages && tour.languages.length > 0 && (
                <div className="flex items-center text-blue-600">
                  <svg className="mr-3 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                    />
                  </svg>
                  <div>
                    <p className="text-sm text-gray-600">{t.languages}</p>
                    <p className="text-lg font-semibold">{tour.languages?.join(' / ')}</p>
                  </div>
                </div>
              )}
              {tour.type && (
                <div className="flex items-center text-azure-600">
                  <svg className="mr-3 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm text-gray-600">{t.groupType}</p>
                    <p className="text-lg font-semibold">{t.types[tour.type]}</p>
                  </div>
                </div>
              )}
            </div>

            {tour.highlights && tour.highlights.length > 0 && (
              <div className="mb-8">
                <h3 className="mb-4 text-2xl font-bold text-gray-900">{t.highlights}</h3>
                <ul className="grid gap-3 md:grid-cols-2">
                  {tour.highlights.map((highlight, i) => (
                    <li key={i} className="flex items-center text-lg text-gray-700">
                      <svg
                        className="mr-3 h-5 w-5 flex-shrink-0 text-azure-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-8 rounded-lg bg-azure-50 p-6">
              <h3 className="mb-4 text-2xl font-bold text-gray-900">{t.bring}</h3>
              <ul className="space-y-2 text-gray-700">
                {t.bringList.map((item) => (
                  <li key={item} className="flex items-center">
                    <svg className="mr-2 h-5 w-5 text-azure-600" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-8 rounded-lg bg-blue-50 p-6">
              <h3 className="mb-4 text-2xl font-bold text-gray-900">{t.meeting}</h3>
              <p className="mb-3 text-gray-700">{t.meetingIntro}</p>
              <ul className="space-y-2 text-gray-700">
                {t.meetingPoints.map((item) => (
                  <li key={item} className="flex items-center">
                    <svg className="mr-2 h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <a
              href="tel:+380975383348"
              className="inline-flex w-full items-center justify-center rounded-lg bg-azure-600 px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-azure-700 md:w-auto"
            >
              <svg className="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              {t.book}
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto max-w-6xl"
        >
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">{t.reviewsTitle}</h2>
            <div className="mx-auto mb-8 h-1 w-24 bg-azure-600"></div>
            {reviews.length > 0 && <p className="text-lg text-gray-600">{t.reviewsCount(reviews.length)}</p>}
            {t.reviewsNote && reviews.length > 0 && <p className="mt-2 text-gray-500">{t.reviewsNote}</p>}
          </div>

          <div className="mb-12 grid gap-8 md:grid-cols-2">
            {reviews.length > 0 ? (
              reviews.map((review, index) => (
                <ReviewCard key={review.id || index} review={review} index={index} lang={lang} />
              ))
            ) : (
              <div className="col-span-2 py-12 text-center">
                <p className="text-gray-600">{t.noReviews}</p>
              </div>
            )}
          </div>

          {/* The form and its messages are Ukrainian-only for now */}
          {lang === 'uk' && <ReviewForm onSuccess={fetchReviews} tourId={tour.id} />}
        </motion.div>
      </div>
    </section>
  );
}
