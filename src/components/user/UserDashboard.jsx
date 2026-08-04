import React, { useState } from 'react';
import { useAuth } from '../../lib/auth/AuthContext';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { useUserProgress } from '../../hooks/useUserProgress';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { useBooks } from '../../hooks/api';
import { motion } from 'framer-motion';
import {
  BookOpenIcon,
  ClockIcon,
  TrophyIcon,
  UserGroupIcon,
  ChartBarIcon,
  CalendarIcon,
  AcademicCapIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { UserDedications } from './UserDedications';

export function UserDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { books = [] } = useBooks();
  const {
    completedLessons,
    achievements,
    progressSummary,
    isLoading
  } = useUserProgress();

  // Get properly completed books (where ALL lessons are finished)
  const { data: completedBooks = [] } = useQuery({
    queryKey: ['userCompletedBooks', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .rpc('get_user_completed_books', { user_id_param: user.id });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user
  });

  if (!user || isLoading) return null;

  const handleLessonClick = (lessonId) => {
    navigate(`/lesson/${lessonId}`);
  };

  const handleBookClick = (bookId) => {
    const book = books.find(b => b.id === bookId);
    navigate(`/book/${book?.slug || bookId}`);
  };

  return (
    <div className="space-y-6 mb-8">
      {/* User Dedications */}
      <UserDedications />

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {t('profile.dashboard')}
        </h2>

        {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 p-4 rounded-lg"
        >
          <div className="flex items-center">
            <BookOpenIcon className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <p className="text-2xl font-bold text-green-900">
                {progressSummary?.total_lessons_completed || 0}
              </p>
              <p className="text-sm text-green-700">{t('profile.completedLessons')}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-blue-50 p-4 rounded-lg"
        >
          <div className="flex items-center">
            <AcademicCapIcon className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <p className="text-2xl font-bold text-blue-900">
                {completedBooks?.length || 0}
              </p>
              <p className="text-sm text-blue-700">{t('lesson.book')}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-yellow-50 p-4 rounded-lg"
        >
          <div className="flex items-center">
            <TrophyIcon className="h-8 w-8 text-yellow-600 mr-3" />
            <div>
              <p className="text-2xl font-bold text-yellow-900">
                {achievements?.length || 0}
              </p>
              <p className="text-sm text-yellow-700">{t('common.success')}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Livres terminés */}
      {completedBooks.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <AcademicCapIcon className="h-5 w-5 mr-2" />
            {t('lesson.book')} ({completedBooks.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedBooks.slice(0, 6).map((book, index) => (
              <motion.div
                key={book.book_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleBookClick(book.book_id)}
                className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border border-green-200 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3">
                  {book.book_image_url ? (
                    <img
                      src={book.book_image_url}
                      alt={book.book_name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <BookOpenIcon className="h-6 w-6 text-green-600" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{book.book_name}</h4>
                    <p className="text-sm text-green-600">
                      🥉 {book.completed_lessons_count} {t('profile.completedLessons')}
                    </p>
                    <p className="text-xs text-gray-500">
                      Terminé le {format(new Date(book.completion_date), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Succès récents */}
      {achievements.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <TrophyIcon className="h-5 w-5 mr-2" />
            Mes succès ({achievements.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {achievements.slice(0, 10).map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-2 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-full"
              >
                <span className="text-lg">🥉</span>
                <span className="text-sm font-medium text-yellow-800">
                  {achievement.achievement_type === 'book_completed' ? 'Livre terminé' : 'Succès'}
                </span>
                <span className="text-xs text-yellow-600">
                  {format(new Date(achievement.earned_at), 'dd MMM', { locale: fr })}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Cours récents */}
      {completedLessons.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <ClockIcon className="h-5 w-5 mr-2" />
            Derniers cours terminés
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {completedLessons.slice(0, 10).map((progress, index) => (
              <motion.div
                key={progress.lesson_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleLessonClick(progress.lesson_id)}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {progress.lesson?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {progress.lesson?.book?.name}
                  </p>
                </div>
                <span className="text-xs text-gray-400">
                  {format(new Date(progress.completed_at), 'dd MMM', { locale: fr })}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Message si aucune progression */}
      {completedLessons.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <BookOpenIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Commencez votre parcours d'étude</h3>
          <p className="text-gray-600 mb-4">
            Terminez votre premier cours pour voir votre progression ici
          </p>
          <button
            onClick={() => {
              const themesSection = document.querySelector('[data-section="themes"]');
              if (themesSection) {
                themesSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Explorer les cours
          </button>
        </div>
      )}
      </div>
    </div>
  );
}