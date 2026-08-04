import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAISearch } from '../../hooks/useAISearch';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, SparklesIcon } from '@heroicons/react/24/outline';

export function AISearch() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { searchLessons, isSearching, results } = useAISearch();
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [searchInitiated, setSearchInitiated] = useState(false);

  const lastQueryRef = useRef('');
  const debounceTimeout = useRef(null);

  const handleLessonSelect = (lesson) => {
    setShowResults(false);
    navigate(`/lesson/${lesson.slug || lesson.id}`, {
      state: { lesson: lesson.book_id ? lesson : null }
    });
  };

  // Fonction pour lancer la recherche
  const triggerSearch = async (searchQuery) => {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) {
      setShowResults(false);
      setSearchInitiated(false);
      lastQueryRef.current = '';
      return;
    }

    setShowResults(true);
    setSearchInitiated(true);

    if (trimmedQuery !== lastQueryRef.current) {
      lastQueryRef.current = trimmedQuery;
      await searchLessons(trimmedQuery);
    }
  };

  // Déclenche la recherche automatiquement avec debounce
  useEffect(() => {
    // vider les résultats dès que la query change
    if (query.trim() === '') {
      lastQueryRef.current = '';
      setShowResults(false);
      setSearchInitiated(false);
    }

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(() => {
      triggerSearch(query);
    }, 400); // 400ms après la dernière frappe

    return () => clearTimeout(debounceTimeout.current);
  }, [query]);

  return (
    <div className="relative w-full">
      <div className="relative">
        <div className="flex items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('home.askQuestion')}
            className="w-full pl-10 pr-12 py-3 text-lg border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400" />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <SparklesIcon className="h-5 w-5 text-blue-500" />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-96 overflow-auto"
          >
            {isSearching ? (
              <div className="flex items-center justify-center p-6">
                <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full mr-2"></div>
                <p className="text-gray-600">{t('search.searching')}</p>
              </div>
            ) : results.length > 0 ? (
              <div>
                <div className="p-3 border-b border-gray-200 bg-gray-50">
                  <p className="text-sm text-gray-500">
                    {results.length} {results.length > 1 ? t('search.resultsFound') : t('search.resultFound')}
                  </p>
                </div>
                {results.map(({ lesson, book, score }) => (
                  <button
                    key={lesson.id}
                    onClick={() => handleLessonSelect(lesson)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {lesson?.image_url ? (
                          <img
                            src={lesson.image_url}
                            alt={lesson.name}
                            className="w-12 h-12 rounded-lg object-cover shadow-sm"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <SparklesIcon className="h-6 w-6 text-blue-600" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900">{lesson.name}</div>
                        {lesson.description && (
                          <div className="text-sm text-gray-500 mt-1 line-clamp-2">{lesson.description}</div>
                        )}
                        {book && (
                          <div className="text-xs text-gray-400 mt-1">{book.name}</div>
                        )}
                        <div className="flex items-center mt-1">
                          <div className="h-2 bg-gray-200 rounded-full w-16">
                            <div
                              className="h-2 bg-blue-500 rounded-full"
                              style={{ width: `${Math.min(100, score * 5)}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-400 ml-2">{t('search.relevance')}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : searchInitiated ? (
              <div className="p-6 text-center">
                <p className="text-gray-500">{t('search.noResultsFor')} "{query}"</p>
                <p className="text-sm text-gray-400 mt-2">{t('search.tryOtherTerms')}</p>
              </div>
            ) : (
              <div className="p-6 text-center">
                <p className="text-gray-500">{t('search.enterSearch')}</p>
              </div>
            )}

            <div className="p-3 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowResults(false)}
                className="w-full text-center text-sm text-blue-600 hover:text-blue-800"
              >
                Fermer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
