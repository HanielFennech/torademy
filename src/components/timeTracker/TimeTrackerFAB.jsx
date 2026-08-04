import React, { useState, useMemo, useEffect } from 'react';
import { PlusIcon, PlayIcon, StopIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { useTranslation } from '../../lib/i18n/LanguageContext';

function formatElapsedTime(startedAt) {
  const start = new Date(startedAt);
  const now = new Date();
  const elapsed = Math.floor((now - start) / 1000);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function TimeTrackerFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [elapsedTime, setElapsedTime] = useState('0:00');
  const { isEnabled, activeSession, startSession, stopSession } = useTimeTracker();
  const { t } = useTranslation();

  useEffect(() => {
    if (activeSession?.started_at) {
      const interval = setInterval(() => {
        setElapsedTime(formatElapsedTime(activeSession.started_at));
      }, 1000);

      setElapsedTime(formatElapsedTime(activeSession.started_at));

      return () => clearInterval(interval);
    }
  }, [activeSession]);

  const ACTIVITIES = useMemo(() => [
    { type: 'Torah', icon: '📖', label: t('heshbon.activities.Torah'), color: 'bg-amber-600 hover:bg-amber-700' },
    { type: 'Tefila', icon: '🛐', label: t('heshbon.activities.Tefila'), color: 'bg-blue-600 hover:bg-blue-700' },
    { type: 'Travail', icon: '💼', label: t('heshbon.activities.Travail'), color: 'bg-emerald-600 hover:bg-emerald-700' },
    { type: 'Repas', icon: '🍽️', label: t('heshbon.activities.Repas'), color: 'bg-green-600 hover:bg-green-700' },
    { type: 'Loisirs', icon: '🎮', label: t('heshbon.activities.Loisirs'), color: 'bg-indigo-600 hover:bg-indigo-700' },
    { type: 'Dodo', icon: '😴', label: t('heshbon.activities.Dodo'), color: 'bg-purple-600 hover:bg-purple-700' },
  ], [t]);

  if (!isEnabled) return null;

  const handleActivityClick = async (activityType) => {
    try {
      await startSession(activityType);
      setIsOpen(false);
    } catch (err) {
      console.error('Error starting activity:', err);
    }
  };

  const handleStop = async () => {
    try {
      await stopSession();
      setIsOpen(false);
    } catch (err) {
      console.error('Error stopping session:', err);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 sm:right-6 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-16 right-0 flex flex-col gap-2 sm:gap-3 mb-2 z-[70]"
          >
            {activeSession && (
              <motion.button
                key="stop"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStop}
                className="flex items-center gap-2 sm:gap-3 bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-full shadow-lg transition-colors text-sm sm:text-base"
              >
                <StopIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-medium">{t('heshbon.stop')}</span>
              </motion.button>
            )}
            {ACTIVITIES.map((activity, index) => (
              <motion.button
                key={activity.type}
                initial={{ opacity: 0, x: 20 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: { delay: index * 0.05 }
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleActivityClick(activity.type)}
                className={`flex items-center gap-2 sm:gap-3 ${activity.color} text-white px-3 sm:px-4 py-2 sm:py-3 rounded-full shadow-lg transition-colors text-sm sm:text-base`}
              >
                <span className="text-lg sm:text-xl">{activity.icon}</span>
                <span className="font-medium whitespace-nowrap">{activity.label}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-xl flex flex-col items-center justify-center transition-colors ${
          activeSession
            ? 'bg-gradient-to-br from-blue-600 to-purple-600'
            : 'bg-gradient-to-br from-blue-600 to-indigo-700'
        }`}
      >
        {activeSession ? (
          <>
            <PlayIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white mb-0.5" />
            <div className="text-white text-[10px] sm:text-xs font-bold leading-none">
              {elapsedTime}
            </div>
          </>
        ) : (
          <motion.div
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <PlusIcon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          </motion.div>
        )}
      </motion.button>

      {activeSession && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center animate-pulse"
        >
          <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white rounded-full"></div>
        </motion.div>
      )}
    </div>
  );
}
