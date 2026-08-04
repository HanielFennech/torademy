import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../../lib/supabase/client';
import { LessonCard } from '../lesson/LessonCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, ChevronDown, X, LayoutGrid, AlignJustify, Headphones, FileText } from 'lucide-react';
import { sortLessons } from '../../utils/lessonSortingUtils';
import { useContentTranslation } from '../../lib/i18n/useContentTranslation';
import { getTranslatedName } from '../../lib/i18n/dbTranslations';

function SkeletonSection() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl skeleton flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 skeleton rounded w-1/3" />
          <div className="h-3 skeleton rounded w-1/5" />
        </div>
      </div>
    </div>
  );
}

function LessonPreviewStrip({ lessons }) {
  const { language } = useContentTranslation();
  const visible = lessons.slice(0, 4);
  const extra = lessons.length - 4;
  return (
    <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
      {visible.map((l) => (
        <div key={l.id} className="w-11 h-8 rounded-md overflow-hidden flex-shrink-0 ring-1 ring-gray-100">
          {l.image_url ? (
            <img src={l.image_url} alt="" className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
              <BookOpen size={12} className="text-blue-400" />
            </div>
          )}
        </div>
      ))}
      {extra > 0 && (
        <div className="w-11 h-8 rounded-md bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500 flex-shrink-0">
          +{extra}
        </div>
      )}
    </div>
  );
}

function SectionBadges({ lessons }) {
  const hasAudio = lessons.some(l => l.audio_url);
  const hasPDF = lessons.some(l => l.pdf_urls?.length > 0);
  if (!hasAudio && !hasPDF) return null;
  return (
    <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
      {hasAudio && (
        <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
          <Headphones size={11} /> Audio
        </span>
      )}
      {hasPDF && (
        <span className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-medium">
          <FileText size={11} /> PDF
        </span>
      )}
    </div>
  );
}

function SectionCard({ section, isOpen, onToggle, onLessonClick }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <button
        onClick={onToggle}
        className="w-full text-left px-5 py-4 flex items-center gap-3 group focus:outline-none"
        aria-expanded={isOpen}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm transition-all duration-200 ${
          isOpen
            ? 'bg-blue-600 shadow-blue-200 shadow-md'
            : 'bg-gradient-to-br from-blue-500 to-blue-600 group-hover:shadow-md group-hover:shadow-blue-100'
        }`}>
          <BookOpen size={18} className="text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold leading-tight truncate transition-colors duration-200 ${
            isOpen ? 'text-blue-600' : 'text-gray-900 group-hover:text-blue-600'
          }`}>
            {section.name}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{section.lessons.length} cours</p>
        </div>

        {!isOpen && (
          <>
            <SectionBadges lessons={section.lessons} />
            <LessonPreviewStrip lessons={section.lessons} />
          </>
        )}

        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className={`flex-shrink-0 transition-colors duration-200 ${isOpen ? 'text-blue-500' : 'text-gray-300 group-hover:text-gray-400'}`}
        >
          <ChevronDown size={20} />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-5 pb-6 pt-2">
              <div className="h-px bg-gradient-to-r from-blue-100 via-blue-50 to-transparent mb-5" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {section.lessons.map((lesson, i) => (
                  <motion.div
                    key={lesson.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: Math.min(i * 0.025, 0.25) }}
                  >
                    <LessonCard lesson={lesson} onClick={() => onLessonClick(lesson)} />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FlatThemeView({ themeBooks, books }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [openSections, setOpenSections] = useState(new Set());
  const searchRef = useRef(null);

  const bookIds = useMemo(() => themeBooks.map(b => b.id), [themeBooks]);

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ['flat-theme-lessons', bookIds.join(',')],
    queryFn: async ({ signal }) => {
      if (!bookIds.length) return [];
      const query = supabase
        .from('lessons')
        .select('id, name, book_id, audio_url, pdf_urls, image_url, author, author_id, "order", slug, name_he, description_he')
        .in('book_id', bookIds)
        .eq('is_hidden', false)
        .order('order', { ascending: true })
        .abortSignal(signal);
      const data = await handleSupabaseError(query);
      return data || [];
    },
    enabled: bookIds.length > 0,
    staleTime: 10 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const bookMap = useMemo(() => Object.fromEntries(books.map(b => [b.id, b])), [books]);

  const getBookPath = useCallback((bookId) => {
    const parts = [];
    let current = bookMap[bookId];
    const seen = new Set();
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      parts.unshift(current.name);
      current = bookMap[current.parent_book_id];
    }
    return parts;
  }, [bookMap]);

  const sections = useMemo(() => {
    const map = new Map();
    for (const lesson of lessons) {
      const path = getBookPath(lesson.book_id);
      const sectionName = path.length > 1 ? path.slice(1).join(' › ') : (path[0] || 'Autres');
      if (!map.has(sectionName)) {
        map.set(sectionName, { name: sectionName, lessons: [] });
      }
      map.get(sectionName).lessons.push(lesson);
    }
    const result = Array.from(map.values());
    result.forEach(s => { s.lessons = sortLessons(s.lessons); });
    result.sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true }));
    return result;
  }, [lessons, getBookPath]);

  const filteredSections = useMemo(() => {
    if (!searchTerm || searchTerm.length < 2) return sections;
    const term = searchTerm.toLowerCase();
    return sections
      .map(s => ({
        ...s,
        lessons: s.lessons.filter(l =>
          l.name?.toLowerCase().includes(term) ||
          l.description?.toLowerCase().includes(term) ||
          s.name.toLowerCase().includes(term)
        ),
      }))
      .filter(s => s.lessons.length > 0);
  }, [sections, searchTerm]);

  useEffect(() => {
    if (searchTerm.length >= 2) {
      setOpenSections(new Set(filteredSections.map(s => s.name)));
    }
  }, [searchTerm]);

  const toggleSection = useCallback((name) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  }, []);

  const expandAll = () => setOpenSections(new Set(filteredSections.map(s => s.name)));
  const collapseAll = () => setOpenSections(new Set());

  const handleLessonClick = useCallback((lesson) => {
    navigate(`/lesson/${lesson.slug || lesson.id}`);
  }, [navigate]);

  const totalLessons = lessons.length;
  const isFiltered = searchTerm.length >= 2;
  const visibleCount = filteredSections.reduce((a, s) => a + s.lessons.length, 0);

  if (isLoading) {
    return (
      <div className="space-y-2.5">
        {[...Array(6)].map((_, i) => <SkeletonSection key={i} />)}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={17} />
          <input
            ref={searchRef}
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Rechercher un cours ou une section..."
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-shadow duration-200 hover:shadow"
          />
          <AnimatePresence>
            {searchTerm && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.12 }}
                onClick={() => { setSearchTerm(''); searchRef.current?.focus(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={15} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={expandAll}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm transition-all duration-150 active:scale-95"
          >
            <LayoutGrid size={15} className="text-gray-500" />
            <span className="hidden sm:inline">Tout ouvrir</span>
            <span className="sm:hidden">Ouvrir</span>
          </button>
          <button
            onClick={collapseAll}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm transition-all duration-150 active:scale-95"
          >
            <AlignJustify size={15} className="text-gray-500" />
            <span className="hidden sm:inline">Tout fermer</span>
            <span className="sm:hidden">Fermer</span>
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-2 px-1">
        <div className="flex items-center gap-1.5 text-sm text-gray-500">
          <BookOpen size={14} className="text-gray-400" />
          {isFiltered ? (
            <span>
              <span className="font-semibold text-gray-700">{visibleCount}</span> cours dans{' '}
              <span className="font-semibold text-gray-700">{filteredSections.length}</span> sections
              <span className="text-gray-400 ml-1">(filtre actif)</span>
            </span>
          ) : (
            <span>
              <span className="font-semibold text-gray-700">{totalLessons}</span> cours ·{' '}
              <span className="font-semibold text-gray-700">{sections.length}</span> sections
            </span>
          )}
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredSections.map((section, i) => (
            <motion.div
              key={section.name}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18, delay: isFiltered ? 0 : Math.min(i * 0.018, 0.12) }}
            >
              <SectionCard
                section={section}
                isOpen={openSections.has(section.name)}
                onToggle={() => toggleSection(section.name)}
                onLessonClick={handleLessonClick}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredSections.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white rounded-2xl border border-gray-100"
          >
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
              <Search size={26} className="text-gray-300" />
            </div>
            <h3 className="font-semibold text-gray-600 mb-1">Aucun cours trouve</h3>
            <p className="text-sm text-gray-400">Essayez un autre terme de recherche</p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Effacer la recherche
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
