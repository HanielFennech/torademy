import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAISearch } from '../../hooks/useAISearch';
import { useBooks } from '../../hooks/api';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  SparklesIcon,
  BookOpenIcon,
  AcademicCapIcon,
  ClockIcon,
  XMarkIcon,
  CommandLineIcon,
} from '@heroicons/react/24/outline';

const RECENT_SEARCHES_KEY = 'torademy_recent_searches';
const MAX_RECENT_SEARCHES = 5;

export function UnifiedSearch() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { searchLessons, isSearching, results: lessonResults, isVectorSearchEnabled } = useAISearch();
  const { books = [] } = useBooks();

  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [activeTab, setActiveTab] = useState('all');

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const debounceTimeout = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading recent searches:', e);
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && showDropdown) {
        setShowDropdown(false);
        inputRef.current?.blur();
      }
    };

    const handleFocusSearch = () => {
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('torademy:focus-search', handleFocusSearch);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('torademy:focus-search', handleFocusSearch);
    };
  }, [showDropdown]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('focus') === 'search') {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [location.search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchLessonsRef = useRef(searchLessons);
  useEffect(() => {
    searchLessonsRef.current = searchLessons;
  }, [searchLessons]);

  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    if (query.trim().length >= 2) {
      debounceTimeout.current = setTimeout(() => {
        searchLessonsRef.current(query);
      }, 400);
    }

    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [query]);

  const filteredBooks = React.useMemo(() => {
    if (!query.trim() || query.length < 2) return [];

    const searchTermLower = query.toLowerCase();
    const normalizedQuery = searchTermLower
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const results = [];
    const seen = new Set();

    const normalizeBookName = (name) => {
      return name.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    };

    const hasOnlySubBooks = (bookId) => {
      const children = books.filter((b) => b.parent_book_id === bookId);
      return children.length > 0;
    };

    const getChildBooks = (parentId) => {
      return books.filter((b) => b.parent_book_id === parentId);
    };

    const queryNumber = normalizedQuery.match(/\d+/)?.[0];
    const queryBookName = queryNumber
      ? normalizedQuery.replace(queryNumber, "").trim()
      : null;

    const scoredBooks = books.map(book => {
      const normalizedName = normalizeBookName(book.name);
      let score = 0;

      if (normalizedName === normalizedQuery) {
        score = 100;
      } else if (queryNumber && queryBookName) {
        const bookHasNumber = normalizedName.match(/\d+/);
        if (bookHasNumber) {
          const bookNumber = bookHasNumber[0];
          const bookNameOnly = normalizedName.replace(bookNumber, "").trim();

          if (bookNumber === queryNumber && bookNameOnly.includes(queryBookName)) {
            score = 95;
          } else if (bookNumber === queryNumber) {
            score = 40;
          } else if (bookNameOnly.includes(queryBookName)) {
            score = 50;
          }
        } else if (normalizedName.includes(queryNumber)) {
          score = 35;
        }
      } else if (normalizedName.startsWith(normalizedQuery)) {
        score = 80;
      } else if (normalizedName.includes(normalizedQuery)) {
        score = 60;
      } else {
        const queryWords = normalizedQuery.split(/\s+/).filter(w => w.length > 1);
        const nameWords = normalizedName.split(/\s+/);
        const matchedWords = queryWords.filter(qw =>
          nameWords.some(nw => nw.includes(qw) || qw.includes(nw))
        );
        if (matchedWords.length > 0) {
          score = 40 * (matchedWords.length / queryWords.length);
        }
      }

      return { book, score };
    });

    const filteredScored = scoredBooks
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const { book, score } of filteredScored) {
      if (seen.has(book.id)) continue;
      seen.add(book.id);

      if (hasOnlySubBooks(book.id)) {
        const children = getChildBooks(book.id);
        for (const child of children) {
          if (!seen.has(child.id)) {
            results.push({
              ...child,
              parentName: book.name,
              searchScore: score,
            });
            seen.add(child.id);
          }
        }
      } else {
        results.push({
          ...book,
          searchScore: score,
        });
      }

      if (results.length >= 8) break;
    }

    return results.slice(0, 8);
  }, [books, query]);

  const addToRecentSearches = (searchQuery) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const updated = [trimmed, ...recentSearches.filter((s) => s !== trimmed)].slice(
      0,
      MAX_RECENT_SEARCHES
    );
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const removeFromRecentSearches = (searchQuery) => {
    const updated = recentSearches.filter((s) => s !== searchQuery);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleLessonSelect = (lesson) => {
    addToRecentSearches(query);
    setShowDropdown(false);
    setQuery('');
    navigate(`/lesson/${lesson.slug || lesson.id}`, {
      state: { lesson }
    });
  };

  const handleBookSelect = (book) => {
    addToRecentSearches(query);
    setShowDropdown(false);
    setQuery('');
    navigate(`/book/${book.slug || book.id}`);
  };

  const handleRecentSearchClick = (search) => {
    setQuery(search);
    setShowDropdown(true);
  };

  const allResults = React.useMemo(() => {
    const combined = [
      ...filteredBooks.map((book) => ({
        type: 'book',
        data: book,
        score: (book.searchScore || 0),
      })),
      ...(lessonResults || [])
        .filter(result => result && result.lesson)
        .map(({ lesson, book, score }) => ({
          type: 'lesson',
          data: lesson,
          book,
          score: Math.min(100, (score || 0) / 100),
        })),
    ];

    return combined.sort((a, b) => b.score - a.score);
  }, [filteredBooks, lessonResults]);

  const filteredResults =
    activeTab === 'all'
      ? allResults
      : activeTab === 'books'
      ? allResults.filter((r) => r.type === 'book')
      : allResults.filter((r) => r.type === 'lesson');

  const hasResults = query.trim().length >= 2 && filteredResults.length > 0;
  const showRecentSearches = !query.trim() && recentSearches.length > 0 && isFocused;

  return (
    <div ref={searchRef} className="relative w-full max-w-3xl mx-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative transition-all duration-300 ${
          isFocused ? 'scale-105' : 'scale-100'
        }`}
      >
        <div
          className={`relative backdrop-blur-xl bg-white/90 rounded-2xl shadow-lg transition-all duration-300 ${
            isFocused
              ? 'ring-2 ring-blue-500/50 shadow-2xl shadow-blue-500/20'
              : 'shadow-lg hover:shadow-xl'
          }`}
        >
          {isVectorSearchEnabled && (
            <div className="flex justify-center mb-2">
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-lg"
              >
                <SparklesIcon className="h-4 w-4 text-white animate-pulse" />
                <span className="text-xs font-bold text-white tracking-wide">
                  {t('home.intelligentSearchUpper')}
                </span>
                <SparklesIcon className="h-4 w-4 text-white animate-pulse" />
              </motion.div>
            </div>
          )}
          <div className="flex items-center px-4 sm:px-6 py-3 sm:py-4">
            <MagnifyingGlassIcon
              className={`h-6 w-6 flex-shrink-0 transition-colors duration-200 ${
                isFocused ? 'text-blue-600' : 'text-gray-400'
              }`}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                setIsFocused(true);
                setShowDropdown(true);
              }}
              onBlur={() => setIsFocused(false)}
              placeholder={t('home.askQuestion')}
              className="flex-1 mx-3 sm:mx-4 text-base sm:text-lg bg-transparent border-none outline-none placeholder-gray-400 min-w-0"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XMarkIcon className="h-5 w-5 text-gray-400" />
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 ml-2 px-3 py-1.5 bg-gray-100 rounded-lg text-xs text-gray-500">
              <CommandLineIcon className="h-3.5 w-3.5" />
              <span>⌘K</span>
            </div>
          </div>

          <AnimatePresence>
            {isFocused && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-t border-gray-100"
              >
                <div className="px-4 py-2 flex gap-2">
                  {[
                    { id: 'all', label: t('home.all'), icon: SparklesIcon },
                    { id: 'books', label: t('home.books'), icon: BookOpenIcon },
                    { id: 'lessons', label: t('home.lessons'), icon: AcademicCapIcon },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeTab === tab.id
                          ? 'bg-blue-500 text-white shadow-md'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {showDropdown && (showRecentSearches || query.trim().length >= 2) && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute z-50 mt-3 w-full backdrop-blur-xl bg-white/95 rounded-2xl shadow-2xl border border-gray-100 max-h-[500px] overflow-hidden"
            >
              {showRecentSearches ? (
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-3 text-sm text-gray-500">
                    <ClockIcon className="h-4 w-4" />
                    <span className="font-medium">{t('home.recentSearches')}</span>
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((search, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 group hover:bg-gray-50 rounded-lg p-2 transition-colors"
                      >
                        <button
                          onClick={() => handleRecentSearchClick(search)}
                          className="flex-1 text-left text-gray-700"
                        >
                          {search}
                        </button>
                        <button
                          onClick={() => removeFromRecentSearches(search)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-all"
                        >
                          <XMarkIcon className="h-4 w-4 text-gray-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : isSearching ? (
                <div className="flex flex-col items-center justify-center p-12">
                  <div className="relative">
                    <div className="animate-spin h-12 w-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full"></div>
                    <SparklesIcon className="absolute inset-0 m-auto h-6 w-6 text-blue-500" />
                  </div>
                  <p className="text-gray-600 mt-4 font-medium">{t('search.searching')}</p>
                </div>
              ) : hasResults ? (
                <div className="overflow-y-auto max-h-[450px]">
                  <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                    <p className="text-sm text-gray-600 font-medium">
                      {filteredResults.length}{' '}
                      {filteredResults.length > 1
                        ? t('search.resultsFound')
                        : t('search.resultFound')}
                    </p>
                  </div>
                  <div className="p-2">
                    {filteredResults.filter(result => result && result.data).map((result, index) => (
                      <motion.button
                        key={`${result.type}-${result.data.id}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() =>
                          result.type === 'book'
                            ? handleBookSelect(result.data)
                            : handleLessonSelect(result.data)
                        }
                        className="w-full text-left p-3 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all group mb-2"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 relative">
                            {result.data.image_url ? (
                              <img
                                src={result.data.image_url}
                                alt={result.data.name}
                                className="w-16 h-16 rounded-xl object-cover shadow-md group-hover:shadow-lg transition-shadow"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                                {result.type === 'book' ? (
                                  <BookOpenIcon className="h-8 w-8 text-white" />
                                ) : (
                                  <AcademicCapIcon className="h-8 w-8 text-white" />
                                )}
                              </div>
                            )}
                            <div className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow-md">
                              {result.type === 'book' ? (
                                <BookOpenIcon className="h-3 w-3 text-blue-600" />
                              ) : (
                                <AcademicCapIcon className="h-3 w-3 text-indigo-600" />
                              )}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                {result.data.parentName && (
                                  <span className="text-gray-500 font-normal">
                                    {result.data.parentName} ›{' '}
                                  </span>
                                )}
                                {result.data.name}
                              </div>
                            </div>
                            {result.data.description && (
                              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                {result.data.description}
                              </p>
                            )}
                            {result.type === 'lesson' && result.book && (
                              <div className="flex items-center gap-2 mt-2">
                                <div className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-lg font-medium">
                                  {result.book.name}
                                </div>
                                {result.score && (
                                  <div className="flex items-center gap-1">
                                    <div className="h-1.5 w-16 bg-gray-200 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                                        style={{
                                          width: `${Math.min(100, result.score * 5)}%`,
                                        }}
                                      ></div>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                      {t('search.relevance')}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : query.trim().length >= 2 ? (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                    <MagnifyingGlassIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-medium">
                    {t('search.noResultsFor')} "{query}"
                  </p>
                  <p className="text-sm text-gray-400 mt-2">{t('search.tryOtherTerms')}</p>
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
