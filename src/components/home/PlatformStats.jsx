import React from 'react';
import { motion } from 'framer-motion';
import { useSiteStats } from '../../hooks/useSiteStats';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import {
  BookOpenIcon,
  AcademicCapIcon,
  UserGroupIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

export function PlatformStats() {
  const { stats, isLoading } = useSiteStats();
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-blue-50 via-cyan-50 to-sky-50 rounded-2xl p-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-2/3 mx-auto mb-8"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-white rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  const statsData = [
    {
      icon: BookOpenIcon,
      value: stats?.total_books || 0,
      label: t('home.torahBooks'),
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    },
    {
      icon: AcademicCapIcon,
      value: stats?.total_lessons || 0,
      label: t('home.lessonsProvided'),
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-50',
      iconColor: 'text-cyan-600'
    }
  ];

  const features = [
    {
      icon: SparklesIcon,
      title: t('home.modernInterface'),
      description: t('home.cleanDesign')
    },
    {
      icon: UserGroupIcon,
      title: t('home.zikouyHarabim'),
      description: t('home.studyInGroups')
    },
    {
      icon: ClockIcon,
      title: t('home.sederYomiTitle'),
      description: t('home.customizableFlexible')
    },
    {
      icon: ArrowTrendingUpIcon,
      title: t('home.studyTracking'),
      description: t('home.detailedProgress')
    },
    {
      icon: CheckCircleIcon,
      title: t('home.hazaraModule'),
      description: t('home.automaticRevisions')
    },
    {
      icon: BookOpenIcon,
      title: t('home.azkaraModule'),
      description: t('home.personalizedReminders')
    }
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50 via-cyan-50 to-sky-50 rounded-2xl p-6 md:p-8 mb-8 border border-blue-100 shadow-lg">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-3">
            <SparklesIcon className="h-8 w-8 text-cyan-600" />
            {t('home.platformStats')}
          </h2>
          <p className="text-gray-600">{t('home.platformSubtitle')}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8 max-w-2xl mx-auto">
          {statsData.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className={`${stat.bgColor} rounded-xl p-4 md:p-6 text-center hover:shadow-lg transition-shadow border border-white`}
            >
              <div className={`inline-flex p-3 rounded-full bg-gradient-to-br ${stat.color} mb-3`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className={`text-2xl md:text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-1`}>
                {stat.value.toLocaleString()}
              </div>
              <div className="text-xs md:text-sm text-gray-600 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <SparklesIcon className="h-5 w-5 text-cyan-600" />
            {t('home.features')}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                className="flex flex-col items-center text-center p-4 rounded-lg hover:bg-white/80 transition-colors"
              >
                <div className="p-2 rounded-full bg-gradient-to-br from-cyan-100 to-blue-100 mb-2">
                  <feature.icon className="h-5 w-5 text-cyan-600" />
                </div>
                <div className="text-sm font-semibold text-gray-900 mb-1">{feature.title}</div>
                <div className="text-xs text-gray-600">{feature.description}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
