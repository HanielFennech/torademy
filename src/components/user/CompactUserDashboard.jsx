import React from 'react';
import { useAuth } from '../../lib/auth/AuthContext';
import { useUserProgress } from '../../hooks/useUserProgress';
import { useMyInProgressLessons } from '../../hooks/useMyInProgressLessons';
import { useAllCompletedLessons } from '../../hooks/useAllCompletedLessons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpenIcon,
  TrophyIcon,
  ChevronRightIcon,
  AcademicCapIcon,
  ChartBarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export function CompactUserDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    achievements,
    progressSummary,
    isLoading
  } = useUserProgress();
  const { inProgressLessons } = useMyInProgressLessons();
  const { allCompletedLessons } = useAllCompletedLessons();

  if (!user || isLoading) return null;

  const totalLessons = allCompletedLessons.length;
  const totalAchievements = achievements?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md p-4 mb-8"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <ChartBarIcon className="h-5 w-5 mr-2" />
          Ma progression
        </h2>
        <button
          onClick={() => navigate('/profile')}
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Voir tout
          <ChevronRightIcon className="h-4 w-4 ml-1" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-2">
            <BookOpenIcon className="h-6 w-6 text-green-600" />
          </div>
          <p className="text-xl font-bold text-green-900">{totalLessons}</p>
          <p className="text-xs text-green-700">Cours terminés</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-2">
            <AcademicCapIcon className="h-6 w-6 text-blue-600" />
          </div>
          <p className="text-xl font-bold text-blue-900">
            {(() => {
              const bookIds = new Set();
              allCompletedLessons.forEach(l => {
                if (l.lesson?.book?.id) bookIds.add(l.lesson.book.id);
              });
              return bookIds.size;
            })()}
          </p>
          <p className="text-xs text-blue-700">Livres étudiés</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-lg mx-auto mb-2">
            <TrophyIcon className="h-6 w-6 text-yellow-600" />
          </div>
          <p className="text-xl font-bold text-yellow-900">{totalAchievements}</p>
          <p className="text-xs text-yellow-700">Succès</p>
        </div>
      </div>

      {/* Mes cours en cours et derniers cours terminés */}
      {(inProgressLessons.length > 0 || allCompletedLessons.length > 0) && (
        <div className="mt-4 pt-4 border-t">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mes cours en cours */}
            {inProgressLessons.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <ClockIcon className="h-4 w-4 text-blue-500" />
                  Mes cours en cours
                </h3>
                <div className="space-y-2">
                  {inProgressLessons.slice(0, 3).map((lesson) => (
                    <div
                      key={lesson.lessonId}
                      onClick={() => navigate(`/lesson/${lesson.lessonId}`)}
                      className="flex items-center gap-2 p-2 hover:bg-blue-50 rounded cursor-pointer border border-blue-100"
                    >
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 animate-pulse" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {lesson.lessonName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {lesson.bookName}
                          {lesson.type === 'study_group' && lesson.groupName && (
                            <span className="text-blue-500"> • {lesson.groupName}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Derniers cours terminés */}
            {allCompletedLessons.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <BookOpenIcon className="h-4 w-4 text-green-500" />
                  Derniers cours terminés
                </h3>
                <div className="space-y-2">
                  {allCompletedLessons.slice(0, 3).map((progress) => (
                    <div
                      key={progress.lesson_id}
                      onClick={() => navigate(`/lesson/${progress.lesson_id}`)}
                      className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {progress.lesson?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {progress.lesson?.book?.name}
                          {progress.from_study_group && progress.group_name && (
                            <span className="text-blue-500"> • {progress.group_name}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}