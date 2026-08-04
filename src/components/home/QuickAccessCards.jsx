import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { ChevronRight } from 'lucide-react';

export function QuickAccessCards() {
  const navigate = useNavigate();
  const { isEnabled } = useTimeTracker();
  const { t } = useTranslation();

  const cards = [
    {
      id: 'klcj',
      title: 'KLCJ',
      subtitle: t('home.scheduleAndCourses'),
      logo: 'https://torademy.com/Torademy/KLCJ/Logo_KLCJ.avif',
      accent: 'bg-blue-50 border-blue-100',
      path: '/klcj',
    },
    {
      id: 'azkara',
      title: 'Azkara',
      subtitle: t('home.azkaraCalendar'),
      logo: 'https://torademy.com/Torademy/Images/azkara.avif',
      accent: 'bg-amber-50 border-amber-100',
      path: '/azkara',
    },
  ];

  if (isEnabled) {
    cards.push({
      id: 'jewishTimer',
      title: t('home.myDay'),
      subtitle: t('home.timeTracking'),
      logo: null,
      emoji: '⏱️',
      accent: 'bg-gray-50 border-gray-100',
      path: '/jewishTimer',
    });
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
      {cards.map((card, index) => (
        <motion.button
          key={card.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.25 }}
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate(card.path)}
          className={`group flex items-center gap-3 p-3 sm:p-4 rounded-xl border bg-white shadow-sm hover:shadow-md transition-all duration-200 text-left`}
        >
          <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${card.accent} border flex items-center justify-center overflow-hidden`}>
            {card.emoji ? (
              <span className="text-xl">{card.emoji}</span>
            ) : (
              <img src={card.logo} alt={card.title} className="w-8 h-8 sm:w-9 sm:h-9 object-contain" loading="lazy" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">{card.title}</p>
            <p className="text-xs text-gray-500 truncate mt-0.5 leading-tight">{card.subtitle}</p>
          </div>

          <ChevronRight size={14} className="flex-shrink-0 text-gray-300 group-hover:text-blue-400 transition-colors" />
        </motion.button>
      ))}
    </div>
  );
}
