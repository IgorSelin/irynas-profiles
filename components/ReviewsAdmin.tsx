'use client';

import { useEffect, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { GoogleAuthProvider, User, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { deleteDoc, deleteField, doc, setDoc } from 'firebase/firestore';
import ReviewCard from './ReviewCard';
import { app, db } from '@/lib/firebase';
import { REPLIES_COLLECTION, fetchReviewData, withReplies } from '@/lib/reviews';
import { staticReviews } from '@/lib/staticReviews';
import { Review } from '@/lib/types';

const MAX_REPLY_LENGTH = 2000;

function errorMessage(error: unknown) {
  // Firestore rules only let the listed Google accounts (by email) write replies
  if (error instanceof FirebaseError && error.code === 'permission-denied') {
    const email = getAuth(app).currentUser?.email;
    return email
      ? `Акаунт ${email} не має права відповідати на відгуки.`
      : 'Google не передав email цього акаунта. Натисніть «Вийти» і увійдіть знову.';
  }
  return 'Не вдалося зберегти. Перевірте інтернет і спробуйте ще раз.';
}

export default function ReviewsAdmin({ tourTitles }: { tourTitles: Record<string, string> }) {
  // undefined: still checking whether someone is signed in
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [signInError, setSignInError] = useState('');
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);

  useEffect(() => onAuthStateChanged(getAuth(app), setUser), []);

  useEffect(() => {
    if (!user) return;
    fetchReviewData()
      .then(({ reviews, replies }) =>
        setReviews(
          withReplies([...reviews, ...staticReviews], replies).sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          ),
        ),
      )
      .catch((error) => {
        console.error('Error loading reviews:', error);
        setLoadError('Не вдалося завантажити відгуки. Оновіть сторінку.');
      });
  }, [user]);

  const signIn = async () => {
    setSignInError('');
    try {
      const provider = new GoogleAuthProvider();
      // By default Firebase asks Google only for `profile`; the Firestore rules need the email
      provider.addScope('email');
      await signInWithPopup(getAuth(app), provider);
    } catch (error) {
      if (error instanceof FirebaseError && error.code === 'auth/popup-closed-by-user') return;
      console.error('Sign-in error:', error);
      setSignInError('Не вдалося увійти. Спробуйте ще раз.');
    }
  };

  const updateReview = (id: string, changes: Partial<Review>) =>
    setReviews((current) => current?.map((review) => (review.id === id ? { ...review, ...changes } : review)) ?? null);

  if (user === undefined) {
    return <AdminLayout>Завантаження...</AdminLayout>;
  }

  if (!user) {
    return (
      <AdminLayout>
        <p className="mb-6 text-gray-700">Увійдіть, щоб відповідати на відгуки на сайті.</p>
        <button
          onClick={signIn}
          className="rounded-full bg-azure-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-azure-700"
        >
          Увійти через Google
        </button>
        {signInError && <p className="mt-4 text-red-600">{signInError}</p>}
      </AdminLayout>
    );
  }

  const isUnanswered = (review: Review) => !review.reply && !review.hidden;
  const unansweredCount = reviews?.filter(isUnanswered).length ?? 0;
  const shownReviews = onlyUnanswered ? reviews?.filter(isUnanswered) : reviews;

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-gray-700">
          Ви увійшли як <span className="font-semibold">{user.email || 'акаунт без email'}</span>
        </p>
        <button onClick={() => signOut(getAuth(app))} className="font-semibold text-azure-600 hover:text-azure-700">
          Вийти
        </button>
      </div>

      {loadError && <p className="text-red-600">{loadError}</p>}
      {!reviews && !loadError && <p className="text-gray-600">Завантаження відгуків...</p>}

      {reviews && (
        <>
          <label className="mb-6 flex items-center gap-2 text-gray-700">
            <input
              type="checkbox"
              checked={onlyUnanswered}
              onChange={(event) => setOnlyUnanswered(event.target.checked)}
              className="h-4 w-4 accent-azure-600"
            />
            Лише без відповіді ({unansweredCount} з {reviews.filter((review) => !review.hidden).length})
          </label>

          <div className="space-y-8">
            {shownReviews?.map((review, index) => (
              <div key={review.id}>
                <p className="mb-2 text-sm font-medium text-azure-700">
                  {review.tourId ? tourTitles[review.tourId] || 'Екскурсія' : 'Загальний відгук'}
                  {review.hidden && (
                    <span className="ml-3 text-red-600">Видалено з сайту, відвідувачі його не бачать</span>
                  )}
                </p>
                <div className={review.hidden ? 'opacity-50' : undefined}>
                  <ReviewCard review={review} index={index} />
                </div>
                <ReviewControls review={review} onChange={(changes) => updateReview(review.id!, changes)} />
              </div>
            ))}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto max-w-3xl px-4">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">Відповіді на відгуки</h1>
        {children}
      </div>
    </main>
  );
}

function ReviewControls({ review, onChange }: { review: Review; onChange: (changes: Partial<Review>) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const replyRef = doc(db, REPLIES_COLLECTION, review.id!);

  const run = async (action: () => Promise<void>) => {
    setIsSaving(true);
    setError('');
    try {
      await action();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving reply:', error);
      setError(errorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  // The reply and the hidden flag share one doc: merge writes keep the other field intact
  const save = () =>
    run(async () => {
      const reply = { text: draft.trim(), date: new Date().toISOString() };
      await setDoc(replyRef, reply, { merge: true });
      onChange({ reply });
    });

  const removeReply = () => {
    if (!confirm('Видалити відповідь із сайту?')) return;
    run(async () => {
      if (review.hidden) await setDoc(replyRef, { text: deleteField(), date: deleteField() }, { merge: true });
      else await deleteDoc(replyRef);
      onChange({ reply: undefined });
    });
  };

  // Hiding keeps the review in Firestore, so a mistake can be undone with «Повернути на сайт»
  const hide = () => {
    if (!confirm(`Видалити відгук від «${review.name}» із сайту?\nЙого можна буде повернути тут же.`)) return;
    run(async () => {
      await setDoc(replyRef, { hidden: true }, { merge: true });
      onChange({ hidden: true });
    });
  };

  const restore = () =>
    run(async () => {
      if (review.reply) await setDoc(replyRef, { hidden: deleteField() }, { merge: true });
      else await deleteDoc(replyRef);
      onChange({ hidden: undefined });
    });

  if (review.hidden) {
    return (
      <div className="mt-3 flex flex-wrap gap-6">
        <button onClick={restore} disabled={isSaving} className="font-semibold text-azure-600 hover:text-azure-700">
          Повернути на сайт
        </button>
        {error && <p className="text-red-600">{error}</p>}
      </div>
    );
  }

  if (!isEditing) {
    return (
      <div className="mt-3 flex flex-wrap gap-6">
        <button
          onClick={() => {
            setDraft(review.reply?.text ?? '');
            setIsEditing(true);
          }}
          className="font-semibold text-azure-600 hover:text-azure-700"
        >
          {review.reply ? 'Редагувати відповідь' : 'Відповісти'}
        </button>
        {review.reply && (
          <button onClick={removeReply} disabled={isSaving} className="font-semibold text-red-600 hover:text-red-700">
            Видалити відповідь
          </button>
        )}
        <button onClick={hide} disabled={isSaving} className="ml-auto font-semibold text-red-600 hover:text-red-700">
          Видалити відгук
        </button>
        {error && <p className="text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg bg-white p-4 shadow-md">
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        rows={4}
        maxLength={MAX_REPLY_LENGTH}
        placeholder={`Відповідь для ${review.name}...`}
        className="w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 focus:border-transparent focus:ring-2 focus:ring-azure-500"
      />
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <div className="mt-3 flex gap-4">
        <button
          onClick={save}
          disabled={isSaving || !draft.trim()}
          className="rounded-lg bg-azure-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-azure-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? 'Збереження...' : 'Опублікувати'}
        </button>
        <button onClick={() => setIsEditing(false)} disabled={isSaving} className="font-semibold text-gray-600">
          Скасувати
        </button>
      </div>
    </div>
  );
}
