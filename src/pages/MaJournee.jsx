import React, { useState, useEffect, useMemo } from 'react';
import { useTimeTracker } from '../hooks/useTimeTracker';
import { DailyRings } from '../components/timeTracker/DailyRings';
import { DailyTimeline } from '../components/timeTracker/DailyTimeline';
import { HomeButton } from '../components/common/HomeButton';
import { useTranslation } from '../lib/i18n/LanguageContext';
import { format } from 'date-fns';
import { fr, he } from 'date-fns/locale';
import { ChevronLeftIcon, ChevronRightIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { HDate, months } from '@hebcal/core';

export default function MaJournee() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [summary, setSummary] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getDailySummary, getDailyTimeline } = useTimeTracker();
  const { t, language } = useTranslation();

  const locale = language === 'he' ? he : fr;

  const hebrewDate = useMemo(() => {
    const hd = new HDate(selectedDate);
    const day = hd.getDate();
    const monthName = hd.getMonthName('h');
    const year = hd.getFullYear();
    return `${day} ${monthName} ${year}`;
  }, [selectedDate]);

  const loadData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const [summaryData, timelineData] = await Promise.all([
        getDailySummary(dateStr),
        getDailyTimeline(dateStr),
      ]);
      setSummary(summaryData || []);
      setTimeline(timelineData || []);
    } catch (err) {
      console.error('Error loading day data:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
    const interval = setInterval(() => loadData(false), 30000);
    return () => clearInterval(interval);
  }, [selectedDate]);

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <HomeButton />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('heshbon.title')}</h1>
          <div className="w-10" />
        </div>

        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <button
              onClick={goToPreviousDay}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors touch-manipulation"
              aria-label={t('common.previous')}
            >
              <ChevronLeftIcon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" />
            </button>

            <div className="text-center flex-1 px-2">
              <div className="text-xl sm:text-3xl font-bold text-blue-600 mb-1">
                {hebrewDate}
              </div>
              <div className="text-sm sm:text-base text-gray-600">
                {format(selectedDate, 'EEEE d MMMM yyyy', { locale })}
              </div>
              {!isToday && (
                <button
                  onClick={goToToday}
                  className="mt-2 text-xs sm:text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 mx-auto touch-manipulation"
                >
                  <CalendarIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  {t('heshbon.backToToday')}
                </button>
              )}
            </div>

            <button
              onClick={goToNextDay}
              disabled={isToday}
              className={`p-2 rounded-lg transition-colors touch-manipulation ${
                isToday
                  ? 'opacity-30 cursor-not-allowed'
                  : 'hover:bg-gray-100'
              }`}
              aria-label={t('common.next')}
            >
              <ChevronRightIcon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
          ) : (
            <DailyRings summary={summary} />
          )}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span>📋</span>
            {t('heshbon.timeline')}
          </h2>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : (
            <DailyTimeline timeline={timeline} />
          )}
        </div>

        <div className="mt-4 sm:mt-6 text-center text-xs sm:text-sm text-gray-500 px-4">
          <p>{t('heshbon.useButton')}</p>
          <p className="mt-1">{t('heshbon.autoTracking')}</p>
        </div>
      </div>
    </div>
  );
}
