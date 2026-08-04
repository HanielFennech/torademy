import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useLessons } from '../hooks/api';
import { useChapters } from '../hooks/api';
import { useBookHierarchy } from '../hooks/useBookHierarchy';
import { LessonCard } from './lesson/LessonCard';
import { BookCard } from './BookCard';
import { Search, BookOpen, Layers } from 'lucide-react';

const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

function extractDayIndex(name) {
  const lower = name.toLowerCase();
  for (let i = 0; i < days.length; i++) {
    if (lower.includes(days[i])) return i;
  }
  return -1;
}

function extractBaseName(name) {
  const cleaned = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const withoutDay = days.reduce(
    (acc, day) => acc.replace(new RegExp(`\\b${day}\\b`, 'i'), ''),
    cleaned
  );
  const baseMatch = withoutDay.match(/^(.+?)\s+\d+[a-z]?\b/i);
  if (baseMatch) return baseMatch[1].trim();
  return withoutDay.trim();
}

function extractNaturalKey(str) {
  const normalized = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const parts = normalized.match(/(\d+)|([^\d]+)/g)?.map(part =>
    /^\d+$/.test(part) ? parseInt(part, 10) : part.trim()
  ) || [];
  return parts;
}

function sortLessons(lessons) {
  const groups = {};

  for (const lesson of lessons) {
    const base = extractBaseName(lesson.name);
    if (!groups[base]) groups[base] = [];
    groups[base].push(lesson);
  }

  const sortedLessons = [];

  const sortedGroupKeys = Object.keys(groups).sort();

  for (const groupKey of sortedGroupKeys) {
    const group = groups[groupKey];

    const enriched = group.map(lesson => ({
      lesson,
      dayIndex: extractDayIndex(lesson.name),
      naturalKey: extractNaturalKey(lesson.name),
    }));

    enriched.sort((a, b) => {
      if (a.dayIndex !== -1 && b.dayIndex !== -1) return a.dayIndex - b.dayIndex;
      if (a.dayIndex !== -1) return -1;
      if (b.dayIndex !== -1) return 1;

      const aKey = a.naturalKey;
      const bKey = b.naturalKey;
      const len = Math.max(aKey.length, bKey.length);
      for (let i = 0; i < len; i++) {
        const aVal = aKey[i];
        const bVal = bKey[i];

        if (aVal === undefined) return -1;
        if (bVal === undefined) return 1;

        if (typeof aVal === "number" && typeof bVal === "number") {
          if (aVal !== bVal) return aVal - bVal;
        } else {
          const cmp = String(aVal).localeCompare(String(bVal), 'fr', { numeric: true });
          if (cmp !== 0) return cmp;
        }
      }
      return 0;
    });

    sortedLessons.push(...enriched.map(e => e.lesson));
  }

  return sortedLessons;
}

export function LessonList({ bookId, onSelectLesson }) {
  const { lessons = [], loading: lessonsLoading } = useLessons(bookId);
  const { chapters = [], loading: chaptersLoading } = useChapters(bookId);
  const {
    currentBook,
    childBooks = [],
    isChildBook,
    hasChildren
  } = useBookHierarchy(bookId);

  const [searchTerm, setSearchTerm] = useState('');

  if (lessonsLoading || chaptersLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Chargement des cours...</p>
        </div>
      </div>
    );
  }

  const filteredLessons = useMemo(() => {
    if (!searchTerm.trim()) return lessons;
    const lowerSearch = searchTerm.toLowerCase();
    return lessons.filter(lesson =>
      lesson.name.toLowerCase().includes(lowerSearch)
    );
  }, [lessons, searchTerm]);

  const directLessons = sortLessons(filteredLessons.filter(l => !l.chapter_id));

  const chaptersWithLessons = chapters
    .map(chapter => ({
      ...chapter,
      lessons: sortLessons(filteredLessons.filter(l => l.chapter_id === chapter.id))
    }))
    .filter(c => c.lessons.length > 0);

  const totalLessonsCount = lessons.length;
  const chaptersCount = chapters.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="search"
              placeholder="Rechercher un cours..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm"
            />
          </div>
        </div>

        {!hasChildren && (
          <div className="flex gap-4">
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-green-600" />
                <div>
                  <div className="text-xs text-gray-500">Cours</div>
                  <div className="text-lg font-bold text-gray-900">{totalLessonsCount}</div>
                </div>
              </div>
            </div>
            {chaptersCount > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <Layers size={20} className="text-green-600" />
                  <div>
                    <div className="text-xs text-gray-500">Chapitres</div>
                    <div className="text-lg font-bold text-gray-900">{chaptersCount}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {hasChildren ? (
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Sous-livres</h2>
            <p className="text-gray-600">Sélectionnez un livre pour voir ses cours</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {childBooks.map((book, index) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <BookCard
                  book={book}
                  onClick={() => onSelectLesson({ type: 'book', data: book })}
                />
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {directLessons.length === 0 && chaptersWithLessons.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <Search size={32} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Aucun cours trouvé
              </h3>
              <p className="text-gray-500">
                {searchTerm
                  ? 'Essayez de modifier vos critères de recherche'
                  : 'Aucun cours disponible pour ce livre'}
              </p>
            </motion.div>
          ) : (
            <>
              {directLessons.length > 0 && (
                <div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                  >
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <BookOpen size={28} className="text-green-600" />
                      Cours du livre
                    </h2>
                  </motion.div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {directLessons.map((lesson, index) => (
                      <motion.div
                        key={lesson.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <LessonCard
                          lesson={lesson}
                          onClick={() => onSelectLesson({ type: 'lesson', data: lesson })}
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {chaptersWithLessons.map((chapter, chapterIndex) => (
                <div key={chapter.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: chapterIndex * 0.1 }}
                    className="mb-6"
                  >
                    <div className="bg-gradient-to-r from-green-50 to-transparent border-l-4 border-green-600 rounded-lg p-6 mb-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Layers size={24} className="text-green-700" />
                        </div>
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-gray-900 mb-2">{chapter.name}</h2>
                          {chapter.description && (
                            <p className="text-gray-700">{chapter.description}</p>
                          )}
                          <div className="mt-2 text-sm text-gray-600">
                            {chapter.lessons.length} cours
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {chapter.lessons.map((lesson, index) => (
                      <motion.div
                        key={lesson.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: (chapterIndex * 0.1) + (index * 0.05) }}
                      >
                        <LessonCard
                          lesson={lesson}
                          onClick={() => onSelectLesson({ type: 'lesson', data: lesson })}
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
