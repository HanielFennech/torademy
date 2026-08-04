import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth/AuthContext';
import { useUserProgress } from '../../hooks/useUserProgress';
import { LessonHeader } from './LessonHeader';
import { LessonContent } from './LessonContent';
import { useBookInfo } from '../../hooks/useBookInfo';
import { useLessons } from '../../hooks/api';
import { Footer } from '../layout/Footer';
import { sortLessons } from '../../utils/lessonSortingUtils';
import { BookmarkIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { Dialog } from '@headlessui/react';
import { useLessonDedication, useRecordDedicationView } from '../../hooks/useLessonDedication';
import { useUserActivity } from '../../hooks/useUserActivity';

export function LessonViewer({ lesson, onBack, onHome, studyGroupInfo = null }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated } = useAuth();
  const { markLessonCompleted, isLessonCompleted } = useUserProgress();
  const { logLessonView } = useUserActivity();

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [hasStartedListening, setHasStartedListening] = useState(false);
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const [showDedicationForm, setShowDedicationForm] = useState(false);

  // =========================
  // 🎯 DEDICATION
  // =========================
  const { dedication: fetchedDedication, loading: dedicationLoading } = useLessonDedication(lesson.id);
  const [dedication, setDedication] = useState(fetchedDedication);
  const { recordView } = useRecordDedicationView();

  useEffect(() => {
    setDedication(fetchedDedication);
  }, [fetchedDedication]);

  useEffect(() => {
    if (dedication?.id) {
      recordView(dedication.id, user?.id || null);
    }
  }, [dedication?.id]);

  // =========================
  // 📊 TRACKING
  // =========================
  useEffect(() => {
    if (lesson?.id) {
      logLessonView(lesson.id);
    }
  }, [lesson?.id]);

  const { book, theme } = useBookInfo(lesson?.book_id);
  const { lessons = [] } = useLessons(lesson?.book_id);

  // =========================
  // ❌ SAFETY
  // =========================
  if (!lesson || !lesson.book_id) {
    return (
      <div className="p-6 text-center text-red-600">
        Donnée de leçon invalide
      </div>
    );
  }

  // =========================
  // 🔥 DOUBLE NAVIGATION SYSTEM
  // =========================

  const fromRecentLessons = location.state?.fromRecentLessons;
  const recentLessonsList = location.state?.recentLessonsList || [];

  // navigation BOOK (classique)
  const sortedLessons = useMemo(() => sortLessons(lessons), [lessons]);

  const bookIndex = sortedLessons.findIndex(l => l.id === lesson.id);
  const bookPrevious = bookIndex > 0 ? sortedLessons[bookIndex - 1] : null;
  const bookNext = bookIndex < sortedLessons.length - 1 ? sortedLessons[bookIndex + 1] : null;

  // navigation BANNER (recent)
  let previousLesson = null;
  let nextLesson = null;

  if (fromRecentLessons && recentLessonsList.length > 0) {
    const isObjectList = recentLessonsList[0] && typeof recentLessonsList[0] === 'object';
    const currentIndex = isObjectList
      ? recentLessonsList.findIndex(l => l.id === lesson.id)
      : recentLessonsList.findIndex(id => id === lesson.id);

    previousLesson = currentIndex > 0
      ? (isObjectList ? recentLessonsList[currentIndex - 1] : { id: recentLessonsList[currentIndex - 1] })
      : null;

    nextLesson = currentIndex < recentLessonsList.length - 1
      ? (isObjectList ? recentLessonsList[currentIndex + 1] : { id: recentLessonsList[currentIndex + 1] })
      : null;
  } else {
    previousLesson = bookPrevious;
    nextLesson = bookNext;
  }

  const navigateToLesson = (targetLesson, isFromBanner = false) => {
    if (!targetLesson) return;

    navigate(`/lesson/${targetLesson.slug || targetLesson.id}`, {
      state: {
        lesson: targetLesson,
        ...(isFromBanner ? { fromRecentLessons: true, recentLessonsList } : {}),
      },
    });
  };

  // =========================
  // ⭐ BOOKMARK
  // =========================
  useEffect(() => {
    if (user && lesson) {
      const bookmarks = JSON.parse(localStorage.getItem(`bookmarks_${user.id}`) || '[]');
      setIsBookmarked(bookmarks.some(b => b.id === lesson.id));
    }
  }, [user, lesson]);

  const toggleBookmark = () => {
    if (!user) return toast.error('Connectez-vous');

    const key = `bookmarks_${user.id}`;
    const bookmarks = JSON.parse(localStorage.getItem(key) || '[]');

    if (isBookmarked) {
      localStorage.setItem(key, JSON.stringify(bookmarks.filter(b => b.id !== lesson.id)));
      setIsBookmarked(false);
    } else {
      bookmarks.push({ id: lesson.id, name: lesson.name });
      localStorage.setItem(key, JSON.stringify(bookmarks));
      setIsBookmarked(true);
    }
  };

  // =========================
  // 🧠 COMPLETION GUARD
  // =========================
  const handleNavigation = (fn) => {
    if (isAuthenticated && hasStartedListening && !isLessonCompleted(lesson.id)) {
      setPendingNavigation(() => fn);
      setShowCompletionDialog(true);
    } else {
      fn();
    }
  };

  const handleConfirmCompletion = async () => {
    await markLessonCompleted(lesson.id);
    setShowCompletionDialog(false);
    pendingNavigation?.();
  };

  const handleContinueWithoutCompletion = () => {
    setShowCompletionDialog(false);
    pendingNavigation?.();
  };

  // =========================
  // 🎨 RENDER
  // =========================
  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col">

        {/* ⭐ Bookmark */}
        {user && (
          <button
            onClick={toggleBookmark}
            className="fixed top-20 right-4 z-40 p-3 bg-white rounded-full shadow"
          >
            {isBookmarked
              ? <BookmarkSolidIcon className="w-6 h-6 text-yellow-500" />
              : <BookmarkIcon className="w-6 h-6" />}
          </button>
        )}

        {/* 🔝 HEADER */}
        <LessonHeader
          lesson={lesson}
          book={book}
          theme={theme}
          onBack={() => handleNavigation(onBack)}
          onHome={() => handleNavigation(onHome)}
          fromRecentLessons={!!fromRecentLessons}

          onPrevious={previousLesson ? () =>
            handleNavigation(() => navigateToLesson(previousLesson, fromRecentLessons))
          : null}

          onNext={nextLesson ? () =>
            handleNavigation(() => navigateToLesson(nextLesson, fromRecentLessons))
          : null}

          onBookPrevious={fromRecentLessons && bookPrevious ? () =>
            handleNavigation(() => navigateToLesson(bookPrevious))
          : null}

          onBookNext={fromRecentLessons && bookNext ? () =>
            handleNavigation(() => navigateToLesson(bookNext))
          : null}

          studyGroupInfo={studyGroupInfo}
        />

        {/* 📚 CONTENT */}
        <LessonContent
          lesson={lesson}
          onAudioStart={() => setHasStartedListening(true)}
          dedication={dedication}
          dedicationLoading={dedicationLoading}
          onOpenDedication={() => {
            if (!user) return toast.error('Connexion requise');
            setShowDedicationForm(true);
          }}
          onNext={nextLesson ? () => handleNavigation(() => navigateToLesson(nextLesson, fromRecentLessons)) : null}
          hasNext={!!nextLesson}
        />

        <Footer />
      </div>

      {/* ✅ COMPLETION MODAL */}
      <Dialog open={showCompletionDialog} onClose={() => {}} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="bg-white rounded-lg p-6 max-w-sm w-full">
            <Dialog.Title className="text-lg font-semibold mb-4">
              Avez-vous terminé ce cours ?
            </Dialog.Title>

            <div className="flex gap-3">
              <button
                onClick={handleConfirmCompletion}
                className="flex-1 bg-green-600 text-white py-2 rounded"
              >
                Oui
              </button>
              <button
                onClick={handleContinueWithoutCompletion}
                className="flex-1 bg-gray-200 py-2 rounded"
              >
                Non
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </>
  );
}