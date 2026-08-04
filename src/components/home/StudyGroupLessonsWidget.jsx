import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStudyGroupLessons } from '../../hooks/useUserStudyGroupLessons';
import {
  UserGroupIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

export function StudyGroupLessonsWidget() {
  const navigate = useNavigate();
  const { studyGroupLessons, isLoading, getNextLessonToStudy, getGroupCompletionStats } = useUserStudyGroupLessons();
  const [expandedGroups, setExpandedGroups] = useState({});

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-20 bg-gray-100 rounded"></div>
          <div className="h-20 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (!studyGroupLessons || studyGroupLessons.length === 0) {
    return null;
  }

  const toggleGroup = (groupId) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const handleLessonClick = (lessonId) => {
    navigate(`/lesson/${lessonId}`);
  };

  const handleGroupClick = (groupId, groupSlug) => {
    navigate(`/study-group/${groupSlug || groupId}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <UserGroupIcon className="h-6 w-6 text-blue-600" />
          Mes groupes d'étude
          <span className="text-sm font-normal text-gray-500">
            ({studyGroupLessons.length} groupe{studyGroupLessons.length > 1 ? 's' : ''})
          </span>
        </h2>
      </div>

      <div className="space-y-3">
        {studyGroupLessons.map((group) => {
          const isExpanded = expandedGroups[group.groupId];
          const nextLesson = getNextLessonToStudy(group.groupId);
          const stats = getGroupCompletionStats(group.groupId);
          const myProgressPercent = stats.myClaimed > 0 ? (stats.myCompleted / stats.myClaimed) * 100 : 0;
          const groupProgressPercent = (stats.groupCompleted / stats.total) * 100;

          return (
            <motion.div
              key={group.groupId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3
                      className="font-semibold text-gray-900 mb-1 cursor-pointer hover:text-blue-600 transition-colors"
                      onClick={() => handleGroupClick(group.groupId, group.groupSlug)}
                    >
                      {group.bookName}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      Organisé par {group.ownerName} • {group.memberCount} membre{group.memberCount > 1 ? 's' : ''}
                    </p>

                    <div className="mb-3 space-y-2">
                      {/* Ma progression personnelle */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-900 font-medium">Ma progression : {stats.myCompleted} / {stats.myClaimed} cours pris</span>
                          <span className="text-blue-600 font-semibold">{Math.round(myProgressPercent)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2.5 rounded-full transition-all duration-300"
                            style={{ width: `${myProgressPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Progression du groupe */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-600">Progression du groupe : {stats.groupCompleted} / {stats.total}</span>
                          <span className="text-gray-500">{Math.round(groupProgressPercent)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-gradient-to-r from-green-400 to-emerald-500 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${groupProgressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {nextLesson && (
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => handleLessonClick(nextLesson.lessonId)}
                          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                        >
                          <BookOpenIcon className="h-4 w-4" />
                          Prochain cours
                          <ArrowRightIcon className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    {!nextLesson && stats.myCompleted === stats.myClaimed && stats.myClaimed > 0 && (
                      <div className="flex items-center gap-2 text-green-600 text-sm font-medium mt-3">
                        <CheckCircleIcon className="h-5 w-5" />
                        Tous les cours terminés !
                      </div>
                    )}

                    {!nextLesson && stats.myCompleted < stats.myClaimed && (
                      <div className="flex items-center gap-2 text-yellow-600 text-sm mt-3">
                        <ClockIcon className="h-5 w-5" />
                        Tous les cours disponibles sont pris par d'autres membres
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => toggleGroup(group.groupId)}
                    className="ml-4 p-2 hover:bg-white/50 rounded-lg transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronUpIcon className="h-5 w-5 text-gray-600" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5 text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-gray-200"
                  >
                    <div className="p-4 bg-gray-50 max-h-64 overflow-y-auto">
                      <div className="space-y-2">
                        {group.lessons.map((lesson) => (
                          <div
                            key={lesson.lessonId}
                            onClick={() => !lesson.isCompleted && !lesson.isClaimedByOthers && handleLessonClick(lesson.lessonId)}
                            className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                              lesson.isCompleted
                                ? 'bg-green-50 border border-green-200'
                                : lesson.isClaimedByOthers
                                ? 'bg-yellow-50 border border-yellow-200'
                                : 'bg-white border border-gray-200 hover:border-blue-300 cursor-pointer hover:shadow-sm'
                            }`}
                          >
                            <div className="flex items-center gap-3 flex-1">
                              {lesson.isCompleted ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-600 flex-shrink-0" />
                              ) : lesson.isClaimedByOthers ? (
                                <ClockIcon className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                              ) : (
                                <div className="h-5 w-5 border-2 border-gray-300 rounded-full flex-shrink-0" />
                              )}

                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-medium truncate ${
                                  lesson.isCompleted ? 'text-green-900' : 'text-gray-900'
                                }`}>
                                  {lesson.lessonName}
                                </p>
                                {lesson.chapterName && (
                                  <p className="text-xs text-gray-500 truncate">
                                    {lesson.chapterName}
                                  </p>
                                )}
                                {lesson.isClaimedByOthers && lesson.claimedByName && (
                                  <p className="text-xs text-yellow-700">
                                    Pris par {lesson.claimedByName}
                                  </p>
                                )}
                              </div>
                            </div>

                            {!lesson.isCompleted && !lesson.isClaimedByOthers && (
                              <ArrowRightIcon className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-4 text-center">
        <button
          onClick={() => navigate('/profile')}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Voir tous mes groupes d'étude →
        </button>
      </div>
    </div>
  );
}
