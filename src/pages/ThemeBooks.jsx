import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { useBooks, useBookThemes } from '../hooks/api';
import { useThemeBySlugOrId } from '../hooks/useThemeBySlugOrId';
import { useBooksWithLessons } from '../hooks/useBooksWithLessons';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, BookOpen, Folder, FolderOpen, ArrowLeft, Search, X } from 'lucide-react';
import { SEOHead } from '../components/seo/SEOHead';
import { FlatThemeView } from '../components/theme/FlatThemeView';

function SkeletonTree() {
  return (
    <div className="space-y-2">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3 px-4 rounded-xl bg-white border border-gray-100" style={{ marginLeft: i % 3 === 0 ? 0 : 24 }}>
          <div className="w-8 h-8 rounded-lg skeleton flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-4 skeleton rounded" style={{ width: `${40 + (i * 11) % 40}%` }} />
            <div className="h-3 skeleton rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ThemeBooks() {
  const { themeId } = useParams();
  const navigate = useNavigate();
  const { books = [], isLoading: booksLoading } = useBooks();
  const { theme, isLoading: themeLoading } = useThemeBySlugOrId(themeId);
  const { bookThemes = [], isLoading: bookThemesLoading } = useBookThemes();
  const { bookIds: booksWithLessons = [], isLoading: lessonsLoading } = useBooksWithLessons();

  const [searchTerm, setSearchTerm] = React.useState('');
  const [openBooks, setOpenBooks] = React.useState(new Set());
  const [highlightedBookId, setHighlightedBookId] = React.useState(null);
  const searchRef = React.useRef(null);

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

  const themeBooks = React.useMemo(() => {
    if (!theme) return [];
    const themeBookIds = bookThemes.filter(bt => bt.theme_id === theme.id).map(bt => bt.book_id);
    const bookMap = Object.fromEntries(books.map(book => [book.id, book]));

    const isBookInTheme = (book) => {
      if (!book) return false;
      if (themeBookIds.includes(book.id)) return true;
      let parent = bookMap[book.parent_book_id];
      const visited = new Set();
      while (parent) {
        if (visited.has(parent.id)) break;
        if (themeBookIds.includes(parent.id)) return true;
        visited.add(parent.id);
        parent = bookMap[parent.parent_book_id];
      }
      return false;
    };

    return books.filter(isBookInTheme).sort(sortBooks);
  }, [books, bookThemes, theme]);

  const matchedBooks = React.useMemo(() => {
    if (!searchTerm || searchTerm.length < 2) return [];
    return themeBooks.filter(book => book.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [themeBooks, searchTerm]);

  React.useEffect(() => {
    const expanded = new Set(openBooks);
    let changed = false;
    let highlighted = null;

    matchedBooks.forEach(book => {
      if (!highlighted) highlighted = book.id;
      let parentId = book.parent_book_id;
      while (parentId) {
        if (!expanded.has(parentId)) { expanded.add(parentId); changed = true; }
        const parent = books.find(b => b.id === parentId);
        parentId = parent?.parent_book_id;
      }
    });

    if (changed) setOpenBooks(expanded);
    setHighlightedBookId(highlighted);

    if (highlighted) {
      setTimeout(() => {
        document.getElementById(`book-${highlighted}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    }
  }, [searchTerm, themeBooks]);

  const toggleBook = (bookId) => {
    setOpenBooks(prev => {
      const updated = new Set(prev);
      updated.has(bookId) ? updated.delete(bookId) : updated.add(bookId);
      return updated;
    });
  };

  const toggleAll = (open) => {
    setOpenBooks(new Set(open ? themeBooks.map(b => b.id) : []));
  };

  const renderBook = (book, level = 0, visited = new Set()) => {
    if (visited.has(book.id)) return null;
    visited.add(book.id);

    const childBooks = themeBooks.filter(b => b.parent_book_id === book.id);
    const hasLessons = booksWithLessons.includes(book.id);
    const hasChildren = childBooks.length > 0;
    const isOpen = openBooks.has(book.id);
    const isHighlighted = highlightedBookId === book.id;

    return (
      <motion.div key={book.id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
        <div
          id={`book-${book.id}`}
          className={`group relative flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-200 cursor-pointer ${
            isHighlighted
              ? 'bg-blue-50 ring-2 ring-blue-400 shadow-sm'
              : hasLessons
              ? 'bg-white hover:bg-blue-50/60 hover:shadow-sm border border-gray-100 hover:border-blue-200'
              : 'bg-gray-50/80 hover:bg-gray-100/80 border border-gray-100'
          }`}
          style={{ marginLeft: `${level * 22}px` }}
          onClick={() => {
            if (hasLessons) navigate(`/book/${book.slug || book.id}`);
            else if (hasChildren) toggleBook(book.id);
          }}
        >
          {hasChildren ? (
            <button
              className="flex-shrink-0 p-1.5 rounded-lg hover:bg-white/80 transition-colors"
              onClick={(e) => { e.stopPropagation(); toggleBook(book.id); }}
            >
              <motion.div animate={{ rotate: isOpen ? 90 : 0 }} transition={{ duration: 0.18 }}>
                <ChevronRight size={18} className="text-gray-500" />
              </motion.div>
            </button>
          ) : (
            <div className={`flex-shrink-0 p-1.5 rounded-lg ${hasLessons ? 'bg-blue-100' : 'bg-gray-100'}`}>
              {hasLessons ? (
                <BookOpen size={16} className="text-blue-600" />
              ) : isOpen ? (
                <FolderOpen size={16} className="text-gray-400" />
              ) : (
                <Folder size={16} className="text-gray-300" />
              )}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <span className={`text-sm font-medium leading-tight ${
              isHighlighted ? 'text-blue-700' : hasLessons ? 'text-gray-900' : 'text-gray-600'
            }`}>
              {book.name}
            </span> 
          </div>

          {hasLessons && (
            <ChevronRight size={16} className="flex-shrink-0 text-gray-300 group-hover:text-blue-400 transition-colors duration-200" />
          )}
        </div>

        <AnimatePresence>
          {hasChildren && isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
              className="space-y-1.5 mt-1.5"
            >
              {childBooks.map(child => renderBook(child, level + 1, visited))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const rootBooks = React.useMemo(() => themeBooks.filter(book => !book.parent_book_id), [themeBooks]);
  const isLoading = booksLoading || themeLoading || bookThemesLoading || lessonsLoading;
  const booksWithLessonsCount = themeBooks.filter(b => booksWithLessons.includes(b.id)).length;

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col">
      {theme && (
        <SEOHead
          pageType="theme"
          pageId={theme.id}
          defaultTitle={theme.name}
          defaultDescription={theme.description || `Découvrez les livres de ${theme.name} sur Torademy`}
          defaultKeywords={[theme.name].filter(Boolean)}
        />
      )}
      <Header />

      {/* Hero */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 50%)`
        }} />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-12 sm:px-6 lg:px-8">
          <motion.button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-white/70 hover:text-white mb-6 transition-colors text-sm"
            whileHover={{ x: -3 }}
            transition={{ duration: 0.15 }}
          >
            <ArrowLeft size={16} />
            Retour aux themes
          </motion.button>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-10 skeleton rounded-lg w-72 bg-white/20" />
                  <div className="h-4 skeleton rounded w-96 bg-white/10" />
                </div>
              ) : theme ? (
                <>
                  <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
                  >
                    {theme.name}
                  </motion.h1>
                  {theme.description && (
                    <motion.p
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.08 }}
                      className="text-base text-blue-100/90 mt-3 max-w-2xl leading-relaxed"
                    >
                      {theme.description}
                    </motion.p>
                  )}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                    className="flex gap-3 mt-6"
                  >
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/15">
                      <div className="text-xs text-blue-200/80 mb-0.5">Sections</div>
                      <div className="text-2xl font-bold">{rootBooks.length}</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/15">
                      <div className="text-xs text-blue-200/80 mb-0.5">Livres avec cours</div>
                      <div className="text-2xl font-bold">{booksWithLessonsCount}</div>
                    </div>
                  </motion.div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <main className="flex-grow max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 w-full">
        {isLoading ? (
          theme?.display_mode === 'flat' ? (
            <div className="space-y-2.5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 h-16 animate-pulse" />
              ))}
            </div>
          ) : (
            <SkeletonTree />
          )
        ) : !theme ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search size={28} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Theme introuvable</h2>
            <button
              onClick={() => navigate('/')}
              className="mt-4 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Retour a l'accueil
            </button>
          </div>
        ) : theme.display_mode === 'flat' ? (
          <FlatThemeView themeBooks={themeBooks} books={books} />
        ) : (
          <>
            <div className="mb-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={17} />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Rechercher un livre..."
                  className="w-full pl-10 pr-9 py-2.5 bg-white border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                />
                <AnimatePresence>
                  {searchTerm && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={() => { setSearchTerm(''); searchRef.current?.focus(); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X size={15} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleAll(true)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm transition-colors"
                >
                  Tout ouvrir
                </button>
                <button
                  onClick={() => toggleAll(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm transition-colors"
                >
                  Tout fermer
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {rootBooks.length > 0 ? (
                rootBooks.map(book => renderBook(book))
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-20 bg-white rounded-2xl border border-gray-100"
                >
                  <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                    <Search size={24} className="text-gray-300" />
                  </div>
                  <h3 className="font-semibold text-gray-600 mb-1">Aucun livre trouve</h3>
                  <p className="text-sm text-gray-400">
                    {searchTerm ? 'Modifiez vos criteres de recherche' : 'Aucun livre disponible pour ce theme'}
                  </p>
                </motion.div>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
