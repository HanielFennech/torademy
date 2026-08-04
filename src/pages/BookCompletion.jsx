import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useBooks, useThemes, useAuthors } from '../hooks/api';
import { useAllLessons } from '../hooks/api/useAllLessons';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { motion } from 'framer-motion';
import { CheckCircleIcon, ArrowRightIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { LessonStats } from '../components/stats/LessonStats';

export default function BookCompletion() {
  const navigate = useNavigate();
  const location = useLocation();
  const { book, theme } = location.state || {};

  const { books = [] } = useBooks();
  const { themes = [] } = useThemes();
  const { authors = [] } = useAuthors();
  const { lessons = [] } = useAllLessons();

  const recentLessons = useMemo(() => {
    return [...lessons]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 6);
  }, [lessons]);

  const similarBooks = useMemo(() => {
    if (!book || !books.length) return [];

    const currentTheme = theme || themes.find(t =>
      books.some(b => b.id === book.id && b.theme_id === t.id)
    );

    if (!currentTheme) return [];

    return books
      .filter(b =>
        b.theme_id === currentTheme.id &&
        b.id !== book.id
      )
      .slice(0, 4);
  }, [book, books, theme, themes]);

  const handleLessonClick = (lesson) => {
    navigate(`/lesson/${lesson.slug || lesson.id}`);
  };

  const handleBookClick = (selectedBook) => {
    navigate('/book-lessons', { state: { book: selectedBook } });
  };

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Aucun livre spécifié</p>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-800"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-grow w-full max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6"
          >
            <CheckCircleIcon className="h-16 w-16 text-green-600" />
          </motion.div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Félicitations !
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Vous avez terminé le livre
          </p>
          <p className="text-2xl font-semibold text-blue-600">
            {book.name}
          </p>
        </motion.div>

        {similarBooks.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <BookOpenIcon className="h-6 w-6 text-blue-600" />
              Livres similaires
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarBooks.map((similarBook) => (
                <motion.button
                  key={similarBook.id}
                  onClick={() => handleBookClick(similarBook)}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 text-left"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {similarBook.name}
                  </h3>
                  {similarBook.description && (
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {similarBook.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center text-blue-600 text-sm font-medium">
                    Découvrir
                    <ArrowRightIcon className="h-4 w-4 ml-1" />
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}

        {recentLessons.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Derniers cours ajoutés
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentLessons.map((lesson) => {
                const lessonBook = books.find(b => b.id === lesson.book_id);
                const author = authors.find(a => a.id === lesson.author_id);

                return (
                  <motion.button
                    key={lesson.id}
                    onClick={() => handleLessonClick(lesson)}
                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden text-left"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {lesson.image_url ? (
                      <div className="h-40 w-full overflow-hidden bg-gray-100 flex items-center justify-center">
                        <img
                          src={lesson.image_url}
                          alt={lesson.name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="h-40 w-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <BookOpenIcon className="h-16 w-16 text-white opacity-50" />
                      </div>
                    )}

                    <div className="p-4">
                      <p className="text-xs text-gray-500 mb-1">
                        {lessonBook?.name || 'Livre inconnu'}
                      </p>
                      <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
                        {lesson.name}
                      </h3>

                      {(author || lesson.author) && (
                        <div className="flex items-center mb-2">
                          {author?.photo_url && (
                            <img
                              src={author.photo_url}
                              alt={author.name}
                              className="w-5 h-5 rounded-full object-cover mr-2"
                              loading="lazy"
                            />
                          )}
                          <p className="text-xs text-gray-500 truncate">
                            Par {author?.name || lesson.author}
                          </p>
                        </div>
                      )}

                      <LessonStats lessonId={lesson.id} />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Retour à l'accueil
          </button>
          {theme && (
            <button
              onClick={() => navigate(`/booktheme/${theme.id}`)}
              className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Explorer plus dans {theme.name}
            </button>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
