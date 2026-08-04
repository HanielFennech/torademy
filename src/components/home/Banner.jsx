import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLessonsFiltered  } from '../../hooks/api/useLessonsFiltered';
import { useBooks, useThemes, useAuthors } from '../../hooks/api';
import { LessonStats } from '../stats/LessonStats';
import { useBannerSettings } from '../../hooks/api/useBannerSettings';
import { useNavigate } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon, ClockIcon, BookOpenIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export function Banner() {
  const navigate = useNavigate();
  const { settings } = useBannerSettings();
  const { lessons, isLoading : lessonsLoading} = useLessonsFiltered({ last: 8 });
  const { books = [], isLoading: booksLoading } = useBooks();
  const { authors = [] } = useAuthors();

  const containerRef = useRef(null);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);

  const isLoading = lessonsLoading || booksLoading;

  useEffect(() => {
    const updateItemsPerView = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.offsetWidth;
      if (width < 400) setItemsPerView(1);
      else if (width < 640) setItemsPerView(1.5);
      else if (width < 900) setItemsPerView(2);
      else if (width < 1200) setItemsPerView(3);
      else setItemsPerView(4);
    };
    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  const displayedLessons = useMemo(() => {
    if (!lessons.length || !books.length) return [];

    if (settings?.mode === 'custom' && settings?.customLessons?.length > 0) {
      return settings.customLessons
        .map(id => lessons.find(l => l.id === id))
        .filter(Boolean)
        .slice(0, 7);
    }

    return [...lessons]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 7);
  }, [lessons, settings, books]);

  const maxScrollIndex = Math.max(0, displayedLessons.length - itemsPerView);

  const scrollToIndex = (index) => {
    if (!containerRef.current) return;
    const item = containerRef.current.querySelector('[data-banner-item]');
    const itemWidth = item?.offsetWidth ?? 300;
    const scrollAmount = index * (itemWidth + 24);
    containerRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    setScrollIndex(index);
  };

  const scrollLeft = () => scrollToIndex(Math.max(0, scrollIndex - 1));
  const scrollRight = () => scrollToIndex(Math.min(maxScrollIndex, scrollIndex + 1));

  const handleLessonSelect = (lesson) => {
    navigate(`/lesson/${lesson.slug || lesson.id}`, {
      state: {
        lesson,
        fromRecentLessons: true,
        recentLessonsList: displayedLessons
      }
    });
  };

  if (isLoading) {
    return (
      <section aria-label="Derniers cours" className="relative bg-gradient-to-br from-white via-blue-50/40 to-cyan-50/30 rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtMy4zMTQgMC02IDIuNjg2LTYgNnMyLjY4NiA2IDYgNiA2LTIuNjg2IDYtNi0yLjY4Ni02LTYtNnoiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLW9wYWNpdHk9Ii4wNSIvPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="relative">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-200/50 bg-white/60 backdrop-blur-md">
            <div className="h-7 w-40 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg animate-pulse" />
            <div className="flex gap-1.5 sm:gap-2">
              <div className="h-9 w-9 bg-gray-200 rounded-full animate-pulse" />
              <div className="h-9 w-9 bg-gray-200 rounded-full animate-pulse" />
            </div>
          </div>
          <div className="flex overflow-x-hidden gap-3 sm:gap-4 md:gap-6 p-4 sm:p-5 md:p-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="flex-none w-[85vw] xs:w-[75vw] sm:w-[280px] md:w-[300px] lg:w-[320px] rounded-xl sm:rounded-2xl overflow-hidden bg-white shadow-lg"
              >
                <div className="h-40 sm:h-48 md:h-52 w-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
                <div className="p-3 sm:p-4 md:p-5 space-y-3">
                  <div className="h-6 w-24 bg-gray-200 rounded-full animate-pulse" />
                  <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                  <div className="flex items-center pt-2 sm:pt-3 border-t border-gray-200">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full bg-gray-200 animate-pulse" />
                    <div className="ml-2 sm:ml-3 h-4 w-32 bg-gray-200 rounded animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!displayedLessons.length) return null;

  return (
    <section aria-label="Derniers cours" className="relative bg-gradient-to-br from-white via-blue-50/40 to-cyan-50/30 rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtMy4zMTQgMC02IDIuNjg2LTYgNnMyLjY4NiA2IDYgNiA2LTIuNjg2IDYtNi0yLjY4Ni02LTYtNnoiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLW9wYWNpdHk9Ii4wNSIvPjwvZz48L3N2Zz4=')] opacity-30" />

      <div className="relative">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-200/50 bg-white/60 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-4 flex-1">
            <h2 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent flex items-center gap-2 sm:gap-3">
              <motion.div
                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              >
                <SparklesIcon className="h-5 w-5 sm:h-7 sm:w-7 text-blue-600" />
              </motion.div>
              <span className="hidden xs:inline">Derniers cours</span>
              <span className="xs:hidden">Récents</span>
            </h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/weekly-lessons')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-full transition-colors"
            >
              📅 Tous les nouveaux
            </motion.button>
          </div>
          <div className="flex gap-1.5 sm:gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/weekly-lessons')}
              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-full transition-colors"
              aria-label="Voir tous les nouveaux cours"
            >
              📅 <span className="hidden xs:inline">Tous</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={scrollLeft}
              disabled={scrollIndex <= 0}
              aria-label="Cours précédent"
              className={`p-2 sm:p-2.5 bg-white rounded-full shadow-lg transition-all ${
                scrollIndex <= 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gradient-to-br hover:from-blue-50 hover:to-cyan-50 hover:shadow-xl'
              }`}
            >
              <ChevronLeftIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={scrollRight}
              disabled={scrollIndex >= maxScrollIndex}
              aria-label="Cours suivant"
              className={`p-2 sm:p-2.5 bg-white rounded-full shadow-lg transition-all ${
                scrollIndex >= maxScrollIndex ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gradient-to-br hover:from-blue-50 hover:to-cyan-50 hover:shadow-xl'
              }`}
            >
              <ChevronRightIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" />
            </motion.button>
          </div>
        </div>

        <div
          ref={containerRef}
          className="flex overflow-x-auto gap-3 sm:gap-4 md:gap-6 p-4 sm:p-5 md:p-6 scroll-smooth no-scrollbar snap-x snap-mandatory"
          role="list"
          tabIndex={-1}
          aria-live="polite"
          aria-relevant="additions removals"
          style={{
            scrollBehavior: 'smooth',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {displayedLessons.map((lesson, index) => {
            const book = books.find(b => b.id === lesson.book_id);
            const author = authors.find(a => a.id === lesson.author_id);

            return (
              <motion.div
                key={lesson.id}
                className="group flex-none w-[85vw] xs:w-[75vw] sm:w-[280px] md:w-[300px] lg:w-[320px] cursor-pointer rounded-xl sm:rounded-2xl overflow-hidden bg-white shadow-lg hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-300 snap-center snap-always"
                data-banner-item
                tabIndex={0}
                role="button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{
                  scale: 1.03,
                  y: -6,
                  transition: { duration: 0.25, ease: 'easeOut' }
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleLessonSelect(lesson)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleLessonSelect(lesson);
                  }
                }}
                aria-label={`Voir le cours ${lesson.name} dans le livre ${book?.name || 'inconnu'}`}
              >
                <div className="relative overflow-hidden">
                  {lesson.image_url ? (
                    <div className="relative h-40 sm:h-48 md:h-52 w-full bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                      <motion.img
                        src={lesson.image_url}
                        alt={lesson.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                        onError={(e) => { e.currentTarget.src = '/fallback.webp'; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <motion.div
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100"
                        initial={{ scale: 0.7 }}
                        whileHover={{ scale: 1 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="bg-white/95 backdrop-blur-sm rounded-full p-3 sm:p-4 md:p-5 shadow-2xl">
                          <PlayIcon className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-blue-600" />
                        </div>
                      </motion.div>
                    </div>
                  ) : (
                    <div className="relative h-40 sm:h-48 md:h-52 w-full bg-gradient-to-br from-blue-100 via-cyan-100 to-sky-100 flex items-center justify-center">
                      <BookOpenIcon className="h-16 w-16 sm:h-18 sm:w-18 md:h-20 md:w-20 text-blue-400/40" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-lg backdrop-blur-sm">
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold">
                      <ClockIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      Nouveau
                    </div>
                  </div>
                </div>

                <div className="p-3 sm:p-4 md:p-5 bg-gradient-to-b from-white to-gray-50/50">
                  <div className="inline-block bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200/50 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full mb-2 sm:mb-3">
                    <p className="text-[10px] sm:text-xs font-bold text-blue-700 truncate" title={book?.name}>
                      {book?.name || 'Livre inconnu'}
                    </p>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[2.5rem] sm:min-h-[3rem] leading-tight mb-2 sm:mb-3">
                    {lesson.name}
                  </h3>

                  {(author || lesson.author) && (
                    <div className="flex items-center pt-2 sm:pt-3 border-t border-gray-200">
                      {author?.photo_url ? (
                        <img
                          src={author.photo_url}
                          alt={author.name}
                          className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full object-cover ring-2 ring-white shadow-md"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-xs sm:text-sm font-bold ring-2 ring-white shadow-md">
                          {(author?.name || lesson.author || 'A').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <p className="ml-2 sm:ml-3 text-xs sm:text-sm text-gray-700 truncate font-semibold" title={author?.name || lesson.author}>
                        {author?.name || lesson.author}
                      </p>
                    </div>
                  )}

                  <div className="mt-2 sm:mt-3">
                    <LessonStats lessonId={lesson.id} />
                  </div>
                </div>

                <div className="absolute inset-0 rounded-2xl ring-1 ring-gray-200 group-hover:ring-2 group-hover:ring-blue-400 transition-all pointer-events-none" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
