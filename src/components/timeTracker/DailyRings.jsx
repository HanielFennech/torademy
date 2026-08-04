import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '../../lib/i18n/LanguageContext';

const BASE_CATEGORY_CONFIG = {
  Kodesh: {
    color: '#1e40af',
    gradient: 'from-blue-600 to-blue-700',
    icon: '📖',
  },
  Life: {
    color: '#059669',
    gradient: 'from-emerald-600 to-green-700',
    icon: '💼',
  },
  Rest: {
    color: '#6366f1',
    gradient: 'from-indigo-600 to-purple-700',
    icon: '🛋️',
  },
};

const RING_SIZES = [
  { radius: 80, strokeWidth: 16, offset: 0 },
  { radius: 100, strokeWidth: 16, offset: 0 },
  { radius: 120, strokeWidth: 16, offset: 0 },
];

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function DailyRings({ summary }) {
  const [mounted, setMounted] = useState(false);
  const [, forceUpdate] = useState(0);
  const { t } = useTranslation();

  const CATEGORY_CONFIG = useMemo(() => ({
    Kodesh: {
      ...BASE_CATEGORY_CONFIG.Kodesh,
      label: t('heshbon.categories.Kodesh'),
    },
    Life: {
      ...BASE_CATEGORY_CONFIG.Life,
      label: t('heshbon.categories.Life'),
    },
    Rest: {
      ...BASE_CATEGORY_CONFIG.Rest,
      label: t('heshbon.categories.Rest'),
    },
  }), [t]);

  useEffect(() => {
    setMounted(true);

    const interval = setInterval(() => {
      forceUpdate(prev => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const totalSeconds = summary.reduce((sum, cat) => sum + (cat.total_seconds || 0), 0);

  const categories = ['Kodesh', 'Life', 'Rest'].map((category, index) => {
    const data = summary.find(s => s.category === category);
    const seconds = data?.total_seconds || 0;
    const percentage = totalSeconds > 0 ? (seconds / totalSeconds) * 100 : 0;

    return {
      category,
      seconds,
      percentage,
      config: CATEGORY_CONFIG[category],
      ringConfig: RING_SIZES[index],
    };
  });

  const mainCategory = categories.reduce((max, cat) =>
    cat.seconds > max.seconds ? cat : max
  , categories[0]);

  const mainPercentage = totalSeconds > 0
    ? Math.round((mainCategory.seconds / totalSeconds) * 100)
    : 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:gap-8">
      <div className="relative" style={{ width: '100%', maxWidth: 280, height: 280 }}>
        <svg width="100%" height="280" viewBox="0 0 280 280" className="transform -rotate-90">
          {categories.map(({ category, percentage, config, ringConfig }, index) => {
            const { radius, strokeWidth } = ringConfig;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = mounted
              ? circumference - (percentage / 100) * circumference
              : circumference;

            return (
              <motion.circle
                key={category}
                cx="140"
                cy="140"
                r={radius}
                stroke={config.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, delay: index * 0.1, ease: 'easeOut' }}
                style={{ opacity: 0.9 }}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl mb-2">{mainCategory.config.icon}</div>
            <div className="text-2xl sm:text-3xl font-bold text-gray-900">
              {mainPercentage}%
            </div>
            <div className="text-xs sm:text-sm text-gray-600 font-medium">
              {mainCategory.config.label.split(' ')[0]}
            </div>
            {totalSeconds > 0 && (
              <div className="text-xs text-gray-500 mt-1">
                {formatTime(totalSeconds)} {t('heshbon.totalTime')}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:gap-3 w-full max-w-sm px-4 sm:px-0">
        {categories.map(({ category, seconds, percentage, config }) => (
          <div
            key={category}
            className="flex items-center justify-between p-2.5 sm:p-3 bg-white rounded-lg border shadow-sm"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-br ${config.gradient}`} />
              <div>
                <div className="font-medium text-gray-900 text-xs sm:text-sm">
                  {config.label}
                </div>
                <div className="text-xs text-gray-500">
                  {formatTime(seconds)}
                </div>
              </div>
            </div>
            <div className="text-base sm:text-lg font-bold text-gray-700">
              {Math.round(percentage)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
