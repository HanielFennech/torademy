import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { LessonList } from '../components/LessonList';
import { useThemes, useBookThemes, useBooksByTheme } from '../hooks/api';
import { useBookBySlugOrId } from '../hooks/useBookBySlugOrId';
import { motion, AnimatePresence } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead';
import { ArrowLeft, ChevronRight, ChevronLeft, BookOpen, FolderOpen } from 'lucide-react';

function SkeletonHeader() {
  return (
    <div className="relative bg-gradient-to-br from-teal-600 via-teal-700 to-teal-800 text-white overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-12 sm:px-6 lg:px-8">
        <div className="h-5 skeleton rounded w-24 mb-6 bg-white/20" />
        <div className="space-y-3">
          <div className="h-10 skeleton rounded-lg w-80 bg-white/20" />
          <div className="h-4 skeleton rounded w-56 bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export function BookLessons() {
  const sortBooks = (a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    if (aName === 'introduction' && bName !== 'introduction') return -1;
    if (bName === 'introduction' && aName !== 'introduction') return 1;
    const aNum = parseInt(aName.match(/\d+/)?.[0] || '0');
    const bNum = parseInt(bName.match(/\d+/)?.[0] || '0');
    if (aNum && bNum) return aNum - bNum;
    return aName.localeCompare(bName);
  };

  const { bookId } = useParams();
  const navigate = useNavigate();

  const { book: currentBook, isLoading: bookLoading } = useBookBySlugOrId(bookId);
  const { themes = [], isLoading: themesLoading } = useThemes();
  const { bookThemes = [], isLoading: bookThemesLoading } = useBookThemes();

  const currentTheme = React.useMemo(() => {
    if (!bookThemes.length || !themes.length || !currentBook) return null;
    const themeId = bookThemes.find(bt => bt.book_id === currentBook.id)?.theme_id;
    return themes.find(t => t.id === themeId);
  }, [currentBook, bookThemes, themes]);

  const { books: themeBooks = [], loading: themeBooksLoading } = useBooksByTheme(currentTheme?.id);

  const sortedThemeBooks = React.useMemo(() => [...themeBooks].sort(sortBooks), [themeBooks]);

  const siblingBooks = React.useMemo(() => {
    if (!currentBook) return [];
    const parentId = currentBook.parent_book_id ?? null;
    return sortedThemeBooks.filter(book => (book.parent_book_id ?? null) === parentId).sort(sortBooks);
  }, [sortedThemeBooks, currentBook]);

  const currentIndexInSiblings = siblingBooks.findIndex(book => book.id === currentBook?.id);
  const hasSiblings = siblingBooks.length > 1;
  const currentIndexInThemeBooks = sortedThemeBooks.findIndex(book => book.id === currentBook?.id);

  const prevBook = hasSiblings
    ? (currentIndexInSiblings > 0 ? siblingBooks[currentIndexInSiblings - 1] : null)
    : (currentIndexInThemeBooks > 0 ? sortedThemeBooks[currentIndexInThemeBooks - 1] : null);

  const nextBook = hasSiblings
    ? (currentIndexInSiblings < siblingBooks.length - 1 ? siblingBooks[currentIndexInSiblings + 1] : null)
    : (currentIndexInThemeBooks < sortedThemeBooks.length - 1 ? sortedThemeBooks[currentIndexInThemeBooks + 1] : null);

  const isLoading = bookLoading || themesLoading || bookThemesLoading || themeBooksLoading;

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col">
      {currentBook && (
        <SEOHead
          pageType="book"
          pageId={currentBook.id}
          defaultTitle={currentBook.name}
          defaultDescription={currentBook.description || `Cours de ${currentBook.name} sur Torademy`}
          defaultKeywords={[currentBook.name, currentTheme?.name].filter(Boolean)}
        />
      )}
      <Header selectedBook={currentBook} />

      {isLoading ? (
        <SkeletonHeader />
      ) : !currentBook ? (
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen size={28} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Livre introuvable</h2>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Retour a l'accueil
            </button>
          </div>
        </div>
      ) : (
        <div className="relative bg-gradient-to-br from-teal-600 via-teal-700 to-teal-800 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `radial-gradient(circle at 30% 60%, rgba(255,255,255,0.3) 0%, transparent 60%), radial-gradient(circle at 70% 10%, rgba(255,255,255,0.15) 0%, transparent 50%)`
          }} />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-12 sm:px-6 lg:px-8">
            <motion.button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-white/70 hover:text-white mb-6 transition-colors text-sm"
              whileHover={{ x: -3 }}
              transition={{ duration: 0.15 }}
            >
              <ArrowLeft size={16} />
              Retour
            </motion.button>

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-3 mb-3"
                >
                  <div className="p-2.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/15 flex-shrink-0">
                    <BookOpen size={24} />
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                    {currentBook.name}
                  </h1>
                </motion.div>

                {currentBook.description && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.08 }}
                    className="text-teal-100/90 max-w-2xl text-sm sm:text-base leading-relaxed mb-4"
                  >
                    {currentBook.description}
                  </motion.p>
                )}

                {currentTheme && (
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                    onClick={() => navigate(`/booktheme/${currentTheme.slug || currentTheme.id}`)}
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3.5 py-1.5 rounded-lg transition-colors border border-white/15 text-sm"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <FolderOpen size={14} />
                    {currentTheme.name}
                  </motion.button>
                )}
              </div>

              {(prevBook || nextBook) && (
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                  className="flex gap-2 lg:flex-col lg:gap-2 flex-wrap"
                >
                  {prevBook && (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate(`/book/${prevBook.slug || prevBook.id}`)}
                      className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl transition-colors border border-white/15 text-sm max-w-[220px]"
                    >
                      <ChevronLeft size={16} className="flex-shrink-0" />
                      <span className="truncate">{prevBook.name}</span>
                    </motion.button>
                  )}
                  {nextBook && (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate(`/book/${nextBook.slug || nextBook.id}`)}
                      className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl transition-colors border border-white/15 text-sm max-w-[220px]"
                    >
                      <span className="truncate">{nextBook.name}</span>
                      <ChevronRight size={16} className="flex-shrink-0" />
                    </motion.button>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="flex-grow max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 w-full">
        {!isLoading && currentBook && (
          <LessonList
            bookId={currentBook.id}
            onSelectLesson={(selection) => {
              if (selection.type === 'lesson') {
                navigate('/', { state: { selectedLesson: selection.data, viewMode: 'lesson' } });
              } else if (selection.type === 'book') {
                navigate(`/book/${selection.data.slug || selection.data.id}`);
              }
            }}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
