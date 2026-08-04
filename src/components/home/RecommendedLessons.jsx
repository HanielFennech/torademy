import { useNavigate } from 'react-router-dom';
import { useRecommendations } from '../../hooks/useRecommendations';
import { AcademicCapIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { Headphones } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '../../lib/i18n/LanguageContext';

export function RecommendedLessons() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { recommendations, loading, error } = useRecommendations(6);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-5 bg-gray-200 rounded w-1/3" />
          <div className="flex gap-3 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex-shrink-0 w-40 h-28 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !recommendations?.length) return null;

  const handleClick = (rec) => {
    navigate(`/lesson/${rec.lesson_id}`, {
      state: { lesson: { id: rec.lesson_id, name: rec.lesson_name, book_id: rec.book_id } }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex items-center gap-2.5 mb-3 px-0.5">
        <div className="p-1.5 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg">
          <SparklesIcon className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">{t('home.recommendedForYou')}</h2>
          <p className="text-xs text-gray-500">{t('home.basedOnYourCourses')}</p>
        </div>
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="sm:hidden -mx-4 px-4">
        <div
          className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar"
        >
          {recommendations.map((rec) => (
            <motion.button
              key={rec.lesson_id}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleClick(rec)}
              className="group flex-shrink-0 w-44 snap-start bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-left hover:shadow-md transition-shadow"
            >
              <div className="h-20 bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center relative">
                <Headphones size={28} className="text-white/60" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
              </div>
              <div className="p-3">
                <p className="font-semibold text-xs text-gray-900 line-clamp-2 leading-snug">{rec.lesson_name}</p>
                {rec.book_name && (
                  <p className="text-[10px] text-gray-400 mt-1 truncate">{rec.book_name}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Desktop: vertical list */}
      <div className="hidden sm:block bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-sm p-5 border border-blue-100 space-y-3">
        {recommendations.map((rec, index) => (
          <motion.button
            key={rec.lesson_id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => handleClick(rec)}
            className="w-full text-left p-4 rounded-xl bg-white hover:bg-blue-50 transition-all border border-gray-100 hover:border-blue-200 hover:shadow-md group"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <AcademicCapIcon className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">{rec.lesson_name}</p>
                {rec.book_name && (
                  <p className="text-sm text-gray-600 mt-0.5">{rec.book_name}</p>
                )}
                <p className="text-xs text-blue-600 mt-1.5 font-medium">{rec.reason}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
