import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../lib/auth/AuthContext';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { useHazara } from '../../hooks/useHazara';
import { useSederYomi } from '../../hooks/useSederYomi';
import { useUserStudyGroupLessons } from '../../hooks/useUserStudyGroupLessons';
import { useMyInProgressLessons } from '../../hooks/useMyInProgressLessons';
import { useAllCompletedLessons } from '../../hooks/useAllCompletedLessons';
import { useUserStats, useUserAchievements } from '../../hooks/useUserStats';
import {
  ClockIcon,
  BookOpenIcon,
  CheckCircleIcon,
  UserGroupIcon,
  CalendarIcon,
  ArrowRightIcon,
  CogIcon,
  FireIcon,
  AcademicCapIcon,
  PlusIcon,
  XCircleIcon,
  TrophyIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const revisionLabels = {
  1: { label: '2ème fois', color: 'bg-blue-500' },
  2: { label: '1 semaine', color: 'bg-green-500' },
  3: { label: '1 mois', color: 'bg-yellow-500' },
  4: { label: '2 mois', color: 'bg-orange-500' },
  5: { label: '3 mois', color: 'bg-purple-500' }
};

export function UnifiedDashboard({ onCreateStudyGroup, onOpenSederYomi }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('todo');

  const { todayReminders, markRevisionCompleted, isMarkingRevision, toggleHazaraForLesson, isTogglingHazara } = useHazara();
  const { subscription, todayLessons } = useSederYomi();
  const { studyGroupLessons, getMyNextLessonToStudy, getGroupCompletionStats } = useUserStudyGroupLessons();
  const { inProgressLessons } = useMyInProgressLessons();
  const { allCompletedLessons } = useAllCompletedLessons();

  const { data: userStats } = useUserStats(user?.id);
  const { data: recentAchievements = [] } = useUserAchievements(user?.id);

  const myGroupsWithTodo = studyGroupLessons?.filter(g => {
    const next = getMyNextLessonToStudy(g.groupId);
    return next !== null;
  });
  const todoCount = (todayReminders?.length || 0) + (todayLessons?.length || 0) + (myGroupsWithTodo?.length || 0);

  const tabs = [
    { id: 'todo', label: t('profile.todo'), icon: FireIcon, badge: todoCount },
    { id: 'studies', label: t('home.myStudies'), icon: BookOpenIcon, badge: (studyGroupLessons?.length || 0) },
    { id: 'achievements', label: t('home.badges'), icon: TrophyIcon, badge: recentAchievements.length }
  ];

  const handleMarkCompleted = async (scheduleId, revisionNumber) => {
    try {
      const isComplete = await markRevisionCompleted({ scheduleId, revisionNumber });
      if (isComplete) {
        toast.success('🎉 Hazara terminée !');
      } else {
        toast.success(`✅ Révision ${revisionNumber} terminée !`);
      }
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleCancelRevision = async (lessonId, lessonName) => {
    if (!confirm(`Annuler toutes les révisions pour "${lessonName}" ?`)) return;
    try {
      await toggleHazaraForLesson({ lessonId, disable: true });
      toast.success('Révisions annulées');
    } catch (error) {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-3 sm:px-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold">{t('profile.dashboard')}</h2>
            <span className="text-blue-200/80 text-sm hidden sm:inline">— {user?.email?.split('@')[0]}</span>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            title="Paramètres"
          >
            <CogIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-white/20 overflow-x-auto -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-all whitespace-nowrap border-b-2 ${
                activeTab === tab.id
                  ? 'text-white border-white'
                  : 'text-blue-200 hover:text-white border-transparent'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id ? 'bg-white text-blue-600' : 'bg-white/20'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait">
          {activeTab === 'todo' && (
            <motion.div
              key="todo"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {todoCount === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircleIcon className="h-16 w-16 mx-auto mb-4 text-green-500" />
                  <p className="text-lg font-medium">{t('profile.noTasksToday')}</p>
                  <p className="text-sm mt-2">{t('profile.enjoyNewCourses')}</p>
                </div>
              ) : (
                <>
                  {todayReminders && todayReminders.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <ClockIcon className="h-5 w-5 text-indigo-600" />
                        <h3 className="font-semibold text-gray-900">Révisions Hazara</h3>
                        <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                          {todayReminders.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {todayReminders.map((reminder) => {
                          const revisionInfo = revisionLabels[reminder.revision_number];
                          return (
                            <div
                              key={reminder.schedule_id}
                              className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <div className={`w-2 h-2 ${revisionInfo.color} rounded-full`}></div>
                                    <h4
                                      className="font-medium text-gray-900 cursor-pointer hover:text-indigo-600"
                                      onClick={() => navigate(`/lesson/${reminder.lesson_id}`, { state: { lesson: { id: reminder.lesson_id, name: reminder.lesson_name, book_id: reminder.book_id } } })}
                                    >
                                      {reminder.lesson_name}
                                    </h4>
                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                      {revisionInfo.label}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600">{reminder.book_name}</p>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleMarkCompleted(reminder.schedule_id, reminder.revision_number)}
                                    disabled={isMarkingRevision}
                                    className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400"
                                  >
                                    Terminé
                                  </button>
                                  <button
                                    onClick={() => handleCancelRevision(reminder.lesson_id, reminder.lesson_name)}
                                    disabled={isTogglingHazara}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                                    title="Annuler"
                                  >
                                    <XCircleIcon className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(todayLessons && todayLessons.length > 0) || (myGroupsWithTodo && myGroupsWithTodo.length > 0) ? (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <BookOpenIcon className="h-5 w-5 text-blue-600" />
                        <h3 className="font-semibold text-gray-900">Prochains cours</h3>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {(todayLessons?.length || 0) + (myGroupsWithTodo?.length || 0)}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {todayLessons && todayLessons.map((lesson) => (
                          <div
                            key={`seder-${lesson.lesson_id}`}
                            onClick={() => navigate(`/lesson/${lesson.lesson_id}`)}
                            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{lesson.lesson_name}</h4>
                                <p className="text-sm text-gray-600">{lesson.book_name}</p>
                              </div>
                              <ArrowRightIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              <CalendarIcon className="h-3 w-3" />
                              Seder Yomi
                            </span>
                          </div>
                        ))}
                        {myGroupsWithTodo && myGroupsWithTodo.map((group) => {
                          const nextLesson = getMyNextLessonToStudy(group.groupId);
                          if (!nextLesson) return null;
                          return (
                            <div
                              key={`group-${group.groupId}`}
                              onClick={() => navigate(`/lesson/${nextLesson.lessonId}`, { state: { lesson: { id: nextLesson.lessonId, name: nextLesson.lessonName, book_id: group.bookId } } })}
                              className="border border-gray-200 rounded-lg p-4 hover:border-green-300 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900">{nextLesson.lessonName}</h4>
                                  <p className="text-sm text-gray-600">{group.bookName}</p>
                                </div>
                                <ArrowRightIcon className="h-5 w-5 text-gray-400" />
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                <UserGroupIcon className="h-3 w-3" />
                                {t('home.group')}: {group.ownerName}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </>
              )}

              <div className="pt-3 border-t border-gray-100 flex gap-2">
                <button
                  onClick={onOpenSederYomi}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
                >
                  <CalendarIcon className="h-4 w-4" />
                  {subscription ? t('home.mySederYomi') : t('home.createSederYomi')}
                </button>
                <button
                  onClick={onCreateStudyGroup}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200"
                >
                  <PlusIcon className="h-4 w-4" />
                  {t('home.createStudyGroup')}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'studies' && (
            <motion.div
              key="studies"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Groupes d'étude */}
              {studyGroupLessons && studyGroupLessons.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <UserGroupIcon className="h-5 w-5 text-green-600" />
                      <h3 className="font-semibold text-gray-900">{t('home.myStudyGroups')}</h3>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        {studyGroupLessons.length}
                      </span>
                    </div>
                    <button
                      onClick={() => navigate('/profile')}
                      className="text-sm text-green-600 hover:text-green-800 font-medium flex items-center gap-1"
                    >
                      {t('home.viewAllMyGroups')}
                      <ArrowRightIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {studyGroupLessons.slice(0, 3).map((group) => {
                      const stats = getGroupCompletionStats(group.groupId);
                      const myProgressPercent = stats.myClaimed > 0 ? (stats.myCompleted / stats.myClaimed) * 100 : 0;
                      const nextLesson = getMyNextLessonToStudy(group.groupId);

                      return (
                        <div
                          key={group.groupId}
                          className="group bg-white border-2 border-green-200 rounded-xl overflow-hidden hover:shadow-xl hover:border-green-400 transition-all"
                        >
                          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 text-white">
                            <div className="flex items-center gap-2 mb-2">
                              <UserGroupIcon className="h-5 w-5" />
                              <span className="text-xs font-medium opacity-90">{group.memberCount} {group.memberCount > 1 ? t('home.members') : t('home.member')}</span>
                            </div>
                            <h4
                              className="font-bold text-lg mb-1 cursor-pointer hover:underline"
                              onClick={() => navigate(`/study-group/${group.groupSlug || group.groupId}`)}
                            >
                              {group.bookName}
                            </h4>
                            <p className="text-xs text-green-50">{t('home.by')} {group.ownerName}</p>
                          </div>

                          <div className="p-4">
                            <div className="mb-4">
                              <div className="flex justify-between items-end mb-2">
                                <span className="text-xs font-medium text-gray-700">{t('home.myProgress')}</span>
                                <span className="text-lg font-bold text-green-600">{Math.round(myProgressPercent)}%</span>
                              </div>
                              <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                <div
                                  className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-500"
                                  style={{ width: `${myProgressPercent}%` }}
                                />
                              </div>
                              <div className="flex justify-between mt-1">
                                <span className="text-xs text-gray-500">{stats.myCompleted} terminés</span>
                                <span className="text-xs text-gray-500">{stats.myClaimed} réclamés</span>
                              </div>
                            </div>

                            {nextLesson ? (
                              <button
                                onClick={() => navigate(`/lesson/${nextLesson.lessonId}`, { state: { lesson: { id: nextLesson.lessonId, name: nextLesson.lessonName, book_id: group.bookId } } })}
                                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2.5 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2 font-medium text-sm shadow-md hover:shadow-lg"
                              >
                                <BookOpenIcon className="h-4 w-4" />
                                Continuer le cours
                              </button>
                            ) : (
                              <div className="flex items-center justify-center gap-2 text-green-600 text-sm font-medium py-2.5">
                                <CheckCircleIcon className="h-5 w-5" />
                                Tous mes cours terminés !
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {studyGroupLessons.length > 3 && (
                    <button
                      onClick={() => navigate('/profile')}
                      className="mt-4 w-full py-3 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 text-green-700 rounded-lg hover:from-green-100 hover:to-emerald-100 hover:border-green-300 transition-all text-sm font-semibold flex items-center justify-center gap-2"
                    >
                      Voir tous mes {studyGroupLessons.length} groupes
                      <ArrowRightIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Cours récemment terminés */}
              {allCompletedLessons.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircleIcon className="h-5 w-5 text-gray-600" />
                    <h3 className="font-semibold text-gray-900">Récemment terminés</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {allCompletedLessons.slice(0, 8).map((progress) => (
                      <div
                        key={progress.id}
                        onClick={() => navigate(`/lesson/${progress.lesson_id}`, { state: { lesson: { id: progress.lesson_id, name: progress.lesson?.name, book_id: progress.lesson?.book_id } } })}
                        className="group bg-white border border-gray-200 rounded-lg p-3 hover:border-green-300 hover:shadow-md cursor-pointer transition-all"
                      >
                        <div className="flex items-start gap-2 mb-2">
                          <CheckCircleIcon className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <p className="text-xs font-medium text-gray-900 line-clamp-2 group-hover:text-green-600 transition-colors">
                            {progress.lesson?.name}
                          </p>
                        </div>
                        <p className="text-xs text-gray-400 truncate">
                          {new Date(progress.completed_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* État vide */}
              {(studyGroupLessons?.length || 0) === 0 && allCompletedLessons.length === 0 && (
                <div className="text-center py-16">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                    <UserGroupIcon className="h-12 w-12 text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{t('home.joinStudyGroup')}</h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    {t('home.joinStudyGroupDesc')}
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-3">
                    <button
                      onClick={onCreateStudyGroup}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg font-medium"
                    >
                      <PlusIcon className="h-5 w-5" />
                      {t('home.createStudyGroup')}
                    </button>
                    <button
                      onClick={() => navigate('/')}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all font-medium"
                    >
                      <BookOpenIcon className="h-5 w-5" />
                      Explorer les cours
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {userStats && (
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-3xl font-bold text-purple-900">
                        Niveau {userStats.level}
                      </h3>
                      <p className="text-sm text-purple-700">
                        {userStats.total_points} points totaux
                      </p>
                    </div>
                    <div className="text-6xl">🏆</div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="bg-white rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">🎓</div>
                      <div className="text-lg font-bold text-gray-900">{userStats.total_lessons_completed}</div>
                      <div className="text-xs text-gray-600">Cours complétés</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">🔥</div>
                      <div className="text-lg font-bold text-orange-600">{userStats.current_streak_days}</div>
                      <div className="text-xs text-gray-600">Jours d'affilée</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">💎</div>
                      <div className="text-lg font-bold text-purple-600">{userStats.longest_streak_days}</div>
                      <div className="text-xs text-gray-600">Meilleure série</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">📚</div>
                      <div className="text-lg font-bold text-green-600">{userStats.books_completed}</div>
                      <div className="text-xs text-gray-600">Livres terminés</div>
                    </div>
                  </div>

                  <div className="bg-white/50 rounded-lg p-3">
                    <div className="flex justify-between text-sm text-purple-700 mb-1">
                      <span>Progression niveau {userStats.level + 1}</span>
                      <span>{100 - (userStats.total_points % 100)} pts restants</span>
                    </div>
                    <div className="w-full bg-purple-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${((userStats.total_points % 100) / 100) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {recentAchievements.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <TrophyIcon className="h-5 w-5 text-yellow-600" />
                    <h3 className="font-semibold text-gray-900">Badges débloqués récemment</h3>
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                      {recentAchievements.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {recentAchievements.slice(0, 6).map((achievement) => {
                      const data = achievement.achievement_data;
                      return (
                        <div
                          key={achievement.id}
                          className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-lg p-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="text-3xl">{data.icon}</div>
                            <div className="flex-1">
                              <h4 className="font-bold text-gray-900">{data.name}</h4>
                              <p className="text-sm text-gray-700">{data.description}</p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-xs font-semibold text-blue-600">
                                  +{data.points} points
                                </span>
                                <span className="text-xs text-gray-500">
                                  {new Date(achievement.earned_at).toLocaleDateString('fr-FR')}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => navigate('/profile')}
                    className="mt-4 w-full py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors text-sm font-medium"
                  >
                    Voir tous mes badges →
                  </button>
                </div>
              )}

              {!userStats && recentAchievements.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <TrophyIcon className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium">Commencez à étudier</p>
                  <p className="text-sm mt-2">Complétez des cours pour débloquer des badges et gagner des points !</p>
                  <button
                    onClick={() => navigate('/')}
                    className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                  >
                    <BookOpenIcon className="h-5 w-5" />
                    Commencer à étudier
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
