import React from 'react';
import { motion } from 'framer-motion';
import { useContentTranslation } from '../lib/i18n/useContentTranslation';
import { getTranslatedName, getTranslatedDescription } from '../lib/i18n/dbTranslations';

export function BookCard({ book, onClick }) {
  const { language } = useContentTranslation();

  const bookName = getTranslatedName(book, language);
  const bookDescription = getTranslatedDescription(book, language);

  return (
    <motion.button
      whileHover={{ scale: 1.015, y: -2 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className="w-full text-left relative p-4 sm:p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-200 transition-all duration-300 group overflow-hidden touch-feedback"
    >
      {book.image_url && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-0 group-hover:opacity-10 transition-opacity duration-500"
          style={{
            backgroundImage: `url(${book.image_url})`,
            transform: 'scale(1.1)',
          }}
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-blue-100/0 group-hover:from-blue-50/30 group-hover:to-blue-100/10 transition-all duration-300" />

      <div className="relative">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
            {bookName}
          </h3>
          <motion.svg
            initial={{ x: -5, opacity: 0 }}
            whileHover={{ x: 0, opacity: 1 }}
            className="w-5 h-5 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </motion.svg>
        </div>

        {bookDescription && (
          <p className="mt-2 text-sm sm:text-base text-gray-600 line-clamp-2">
            {bookDescription}
          </p>
        )}

        {book.author && (
          <div className="mt-3 flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-semibold">
              {book.author.charAt(0)}
            </div>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              {book.author}
            </p>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 to-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </div>
    </motion.button>
  );
}
