import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { LessonCard } from '../components/lesson/LessonCard';
import { useLessonsFiltered } from '../hooks/api/useLessonsFiltered';
import { motion } from 'framer-motion';
import { CalendarIcon, ArrowLeftIcon, ShareIcon, SparklesIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { sortLessons } from '../utils/lessonSortingUtils';

const groupLessonsByGrandparent = (lessons) => {
  const map = new Map();
  for (const lesson of lessons) {
    const grandId = lesson.grandparent_name || lesson.parent_name || lesson.book_name || 'Autres';
    if (!map.has(grandId)) {
      map.set(grandId, {
        id: grandId,
        grandparent_name: lesson.grandparent_name || lesson.parent_name || lesson.book_name,
        lessons: [],
      });
    }
    map.get(grandId).lessons.push(lesson);
  }

  return Array.from(map.values()).map((grand) => {
    const direct = [];
    const level2Map = new Map();
    grand.lessons.forEach((lesson) => {
      const isDirect =
        lesson.parent_name === grand.grandparent_name &&
        (!lesson.book_name || lesson.book_name === grand.grandparent_name);
      if (isDirect) direct.push(lesson);
      else {
        const level2Name = lesson.parent_name !== grand.grandparent_name ? lesson.parent_name : lesson.book_name;
        if (!level2Map.has(level2Name)) level2Map.set(level2Name, []);
        level2Map.get(level2Name).push(lesson);
      }
    });

    const sortedDirect = sortLessons(direct);
    const sortedLevel2Map = new Map();
    level2Map.forEach((lessons, key) => {
      sortedLevel2Map.set(key, sortLessons(lessons));
    });

    return { ...grand, direct: sortedDirect, level2Map: sortedLevel2Map };
  });
};

export function WeeklyLessons() {
  const navigate = useNavigate();

  const [filterType, setFilterType] = useState('week');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const endDateInputRef = useRef(null);

  const dateRangeError = React.useMemo(() => {
    if (!customStartDate || !customEndDate) return null;

    const start = new Date(customStartDate);
    const end = new Date(customEndDate);
    if (start > end) return 'La date de début doit être antérieure à la date de fin';
    const diffTime = Math.abs(end - start);
    if (diffTime / (1000 * 60 * 60 * 24) > 30) return 'La plage de dates ne peut pas dépasser 1 mois (30 jours)';
    return null;
  }, [customStartDate, customEndDate]);

  // --- CALCUL DES DATES à passer au hook ---
  const { startDate, endDate } = React.useMemo(() => {
    const now = new Date();
    let s = null;
    let e = now.toISOString();

    if (filterType === 'week') s = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    else if (filterType === 'month') s = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    else if (filterType === 'custom' && !dateRangeError) {
      if (customStartDate && customEndDate) {
        s = new Date(customStartDate).toISOString();
        e = new Date(customEndDate).toISOString();
      }
    }

    return { startDate: s, endDate: e };
  }, [filterType, customStartDate, customEndDate, dateRangeError]);

  // --- HOOK qui récupère les leçons filtrées automatiquement ---
  // WeeklyLessons.jsx — remplace l'appel au hook

const { lessons: filteredLessons = [], isLoading } = useLessonsFiltered({
  filterType,                                        // ← passe filterType directement
  customStartDate: filterType === 'custom' ? customStartDate : undefined,
  customEndDate:   filterType === 'custom' ? customEndDate   : undefined,
});

  const lessonsByGrandparent = React.useMemo(
    () => groupLessonsByGrandparent(filteredLessons),
    [filteredLessons]
  );

  const getPageTitle = () => {
    switch (filterType) {
      case 'week': return 'Nouveautés de la semaine';
      case 'month': return 'Nouveautés du mois';
      case 'custom': return 'Nouveaux cours';
      default: return 'Nouveautés';
    }
  };

  const getCountText = () => {
    switch (filterType) {
      case 'week': return 'ajoutés cette semaine';
      case 'month': return 'ajoutés ce mois';
      case 'custom': return 'dans la période sélectionnée';
      default: return 'ajoutés';
    }
  };

  const handleLessonSelect = (lesson) => {
    navigate(`/lesson/${lesson.slug || lesson.id}`, { state: { lesson, viewMode: 'lesson' } });
  };

  const handleStartDateChange = (e) => {
    setCustomStartDate(e.target.value);
    if (e.target.value && endDateInputRef.current) {
      setTimeout(() => {
        endDateInputRef.current.focus();
        if (endDateInputRef.current && typeof endDateInputRef.current.showPicker === 'function') {
          try { endDateInputRef.current.showPicker(); } catch { }
        }
      }, 100);
    }
  };

  const handleDateInputFocus = (e) => {
    if (typeof e.target.showPicker === 'function') {
      try { e.target.showPicker(); } catch { }
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/weekly-lessons`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Torademy - Nouveautés de la semaine',
          text: 'Découvrez les nouveaux cours de cette semaine sur Torademy',
          url: shareUrl,
        });
        toast.success('Lien partagé !');
      } catch (err) {
        if (err.name !== 'AbortError') toast.error('Erreur lors du partage');
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Lien copié dans le presse-papier !');
      } catch {
        window.prompt('Copiez ce lien pour partager :', shareUrl);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-grow max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Header / Actions */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              >
                <SparklesIcon className="h-8 w-8 text-blue-600" />
              </motion.div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {getPageTitle()}
              </h1>
            </div>
          </div>

          {/* Date Filter */}
          <div className="mb-4 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <AdjustmentsHorizontalIcon className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Filtrer par période</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterType('week')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    filterType === 'week' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Cette semaine
                </button>
                <button
                  onClick={() => setFilterType('month')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    filterType === 'month' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Dernier mois
                </button>
                <button
                  onClick={() => setFilterType('custom')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    filterType === 'custom' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Plage personnalisée (max. 1 mois)
                </button>
              </div>

              {filterType === 'custom' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col gap-3 pt-2">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={handleStartDateChange}
                        onFocus={handleDateInputFocus}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                      <input
                        ref={endDateInputRef}
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        onFocus={handleDateInputFocus}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  {dateRangeError ? (
                    <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-800">
                      ⚠️ {dateRangeError}
                    </div>
                  ) : (
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
                      ℹ️ La plage de dates est limitée à 30 jours maximum
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center text-blue-600 hover:text-blue-800 px-3 py-2 rounded-md border border-blue-600 hover:bg-blue-50 text-sm font-medium"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-1" />
                Accueil
              </button>

              <button
                onClick={handleShare}
                className="inline-flex items-center px-3 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-sm font-medium"
              >
                <ShareIcon className="h-4 w-4 mr-1" />
                Partager
              </button>
            </div>

            {filteredLessons.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-2 rounded-md border border-gray-200">
                <CalendarIcon className="h-5 w-5 text-blue-600" />
                <span className="font-semibold">{filteredLessons.length} cours</span>
                <span className="hidden sm:inline">{getCountText()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="text-center text-gray-600 py-12">Chargement...</div>
        ) : filteredLessons.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun cours trouvé pour cette période</h3>
            <p className="text-gray-600">Essayez de sélectionner une autre période ou ajustez vos filtres.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {lessonsByGrandparent
              .slice()
              .sort((a, b) => b.lessons.length - a.lessons.length)
              .map((grand, grandIndex) => (
                <motion.div
                  key={grand.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: grandIndex * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg p-6"
                >
                  <div className="mb-6 pb-4 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900">📘 {grand.grandparent_name}</h2>
                    <p className="text-sm text-gray-500 mt-1">{grand.lessons.length} cours</p>
                  </div>

                  {grand.direct.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-xl font-bold mb-4 text-gray-800">Cours directs</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {grand.direct.map((lesson, index) => (
                          <motion.div
                            key={lesson.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                          >
                            <LessonCard lesson={lesson} onClick={() => handleLessonSelect(lesson)} />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.from(grand.level2Map.entries()).map(([level2Name, lessons]) => (
                    <div key={level2Name} className="mb-8 last:mb-0">
                      <h3 className="text-xl font-bold mb-4 text-gray-800">{level2Name}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {lessons.map((lesson, index) => (
                          <motion.div
                            key={lesson.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                          >
                            <LessonCard lesson={lesson} onClick={() => handleLessonSelect(lesson)} />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </motion.div>
              ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
