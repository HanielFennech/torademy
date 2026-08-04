import React from 'react';
import { DocumentIcon } from '@heroicons/react/24/outline';
import { Headphones } from 'lucide-react';
import { LessonStats } from '../stats/LessonStats';
import { motion } from 'framer-motion';
import { useContentTranslation } from '../../lib/i18n/useContentTranslation';
import { getTranslatedName, getTranslatedDescription } from '../../lib/i18n/dbTranslations';
import { useAuthors } from '../../hooks/api';
import { ShareButton } from '../common/ShareButton';

export function LessonCard({ lesson, onClick }) {
  const { language } = useContentTranslation();
  const { authors = [] } = useAuthors();
  const hasAudio = lesson.audio_url || lesson.audio_urls?.length > 0;
  const hasPDF = lesson.pdf_urls?.length > 0;

  const lessonName = getTranslatedName(lesson, language);
  const lessonDescription = getTranslatedDescription(lesson, language);
  const author = authors.find(a => a.id === lesson.author_id);

  return (
    <motion.div
      whileHover={{ scale: 1.015, y: -2 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all duration-300 cursor-pointer overflow-hidden group touch-feedback"
    >
      <div className="relative w-full aspect-[3/2] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        {lesson.image_url ? (
          <motion.img
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.4 }}
            src={lesson.image_url}
            alt={lessonName}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
            <Headphones size={32} className="text-blue-300" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {hasAudio && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg scale-90 group-hover:scale-100 transition-transform duration-200">
              <Headphones size={22} className="text-blue-600" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 relative">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 to-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

        <h3 className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2">
          {lessonName}
        </h3>

        {lessonDescription && (
          <p className="text-gray-500 mt-1.5 line-clamp-2 text-sm leading-relaxed">
            {lessonDescription}
          </p>
        )}

        {(author || lesson.author) && (
          <div className="flex items-center pt-3 mt-3 border-t border-gray-100">
            {author?.photo_url ? (
              <img
                src={author.photo_url}
                alt={author.name}
                className="w-7 h-7 rounded-full object-cover ring-2 ring-white shadow-sm"
                loading="lazy"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold ring-2 ring-white shadow-sm flex-shrink-0">
                {(author?.name || lesson.author || 'A').charAt(0).toUpperCase()}
              </div>
            )}
            <p className="ml-2 text-xs text-gray-700 truncate font-medium flex-1 min-w-0" title={author?.name || lesson.author}>
              {author?.name || lesson.author}
            </p>
          </div>
        )}

        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
          <div className="flex gap-2 text-xs flex-wrap">
            {hasAudio && (
              <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full font-medium">
                <Headphones size={13} /> Audio
              </span>
            )}
            {hasPDF && (
              <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full font-medium">
                <DocumentIcon className="h-3.5 w-3.5" /> PDF
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <LessonStats lessonId={lesson.id} />
            <ShareButton lesson={lesson} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
