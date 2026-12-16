import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { fetchReviewData, selectReviews } from '@/lib/reviews';
import { REVIEWS_CACHE_TAG } from '@/lib/serverReviews';

// A person needs more than a few seconds to pick a rating and write a review
const MIN_FILL_MS = 3000;
const LINK_PATTERN = /(https?:\/\/|www\.)/i;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tourId = searchParams.get('tourId') || undefined;

    const reviews = selectReviews(await fetchReviewData(), tourId);

    return NextResponse.json({ reviews });
  } catch (error: any) {
    console.error('Error fetching reviews from Firestore:', error);

    if (error?.code === 7 || error?.message?.includes('PERMISSION_DENIED')) {
      return NextResponse.json(
        {
          error: 'Firestore API не увімкнено. Див. FIREBASE_SETUP_FIX.md для інструкцій.',
          details: 'PERMISSION_DENIED: Cloud Firestore API has not been used in project before or it is disabled.',
        },
        { status: 503 },
      );
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: `Failed to fetch reviews: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ error: 'Failed to fetch reviews from Firestore' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, text, rating, tourId, website, fillMs } = body;

    // Bot traps: `website` is a hidden field people never see, and `fillMs` is how long the form was open.
    // Bots get the usual success answer, so they don't learn to work around it, but nothing is saved.
    if (website || typeof fillMs !== 'number' || fillMs < MIN_FILL_MS) {
      return NextResponse.json({ success: true, message: 'Review submitted successfully' });
    }

    // Validation
    if (!name || !text || !rating) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    if (text.length < 10 || text.length > 1000) {
      return NextResponse.json({ error: 'Review text must be between 10 and 1000 characters' }, { status: 400 });
    }

    // Spam reviews advertise something; real guests have no reason to post links
    if (LINK_PATTERN.test(name) || LINK_PATTERN.test(text)) {
      return NextResponse.json({ error: 'Посилання у відгуках не дозволені.' }, { status: 400 });
    }

    const reviewsRef = collection(db, 'reviews');
    const newReview = {
      name: name.trim(),
      text: text.trim(),
      rating: Number(rating),
      date: new Date().toISOString(),
      approved: true,
      ...(tourId && { tourId: tourId.trim() }),
    };

    const docRef = await addDoc(reviewsRef, newReview);
    revalidateTag(REVIEWS_CACHE_TAG);

    return NextResponse.json({
      success: true,
      message: 'Review submitted successfully',
      id: docRef.id,
    });
  } catch (error: any) {
    console.error('Error adding review to Firestore:', error);

    if (error?.code === 7 || error?.message?.includes('PERMISSION_DENIED')) {
      return NextResponse.json(
        {
          error: 'Firestore API не увімкнено. Увімкніть Cloud Firestore API у Google Cloud Console.',
          details: 'PERMISSION_DENIED: Cloud Firestore API has not been used in project before or it is disabled.',
          helpUrl: 'https://console.developers.google.com/apis/api/firestore.googleapis.com/overview',
        },
        { status: 503 },
      );
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: `Failed to add review: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ error: 'Failed to add review to Firestore' }, { status: 500 });
  }
}
