import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, SparklesIcon, CheckCircleIcon, InformationCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useAnnouncements } from '../../hooks/useAnnouncements';
import Confetti from 'react-confetti';

const announcementStyles = {
  success: {
    bg: 'bg-gradient-to-br from-green-50 to-emerald-50',
    border: 'border-green-200',
    icon: CheckCircleIcon,
    iconColor: 'text-green-600',
    buttonBg: 'bg-green-600 hover:bg-green-700',
    accentColor: 'from-green-400 to-emerald-500'
  },
  info: {
    bg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
    border: 'border-blue-200',
    icon: InformationCircleIcon,
    iconColor: 'text-blue-600',
    buttonBg: 'bg-blue-600 hover:bg-blue-700',
    accentColor: 'from-blue-400 to-cyan-500'
  },
  warning: {
    bg: 'bg-gradient-to-br from-yellow-50 to-amber-50',
    border: 'border-yellow-200',
    icon: ExclamationTriangleIcon,
    iconColor: 'text-yellow-600',
    buttonBg: 'bg-yellow-600 hover:bg-yellow-700',
    accentColor: 'from-yellow-400 to-amber-500'
  },
  celebration: {
    bg: 'bg-gradient-to-br from-purple-50 to-pink-50',
    border: 'border-purple-200',
    icon: SparklesIcon,
    iconColor: 'text-purple-600',
    buttonBg: 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700',
    accentColor: 'from-purple-400 to-pink-500'
  }
};

export function AnnouncementPopup() {
  const { unviewedAnnouncements, markAsViewed } = useAnnouncements();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (unviewedAnnouncements.length > 0 && unviewedAnnouncements[currentIndex]?.type === 'celebration') {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, unviewedAnnouncements]);

  if (!unviewedAnnouncements.length) {
    return null;
  }

  const currentAnnouncement = unviewedAnnouncements[currentIndex];
  const style = announcementStyles[currentAnnouncement.type] || announcementStyles.info;
  const Icon = style.icon;

  const handleClose = async () => {
    await markAsViewed(currentAnnouncement.id);

    if (currentIndex < unviewedAnnouncements.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={handleClose}
      >
        {showConfetti && (
          <Confetti
            width={windowSize.width}
            height={windowSize.height}
            recycle={false}
            numberOfPieces={500}
            gravity={0.3}
          />
        )}

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative max-w-lg w-full ${style.bg} ${style.border} border-2 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}
        >
          <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${style.accentColor}`} />

          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white shadow-md transition-all hover:scale-110 z-10"
          >
            <XMarkIcon className="h-5 w-5 text-gray-600" />
          </button>

          {/* Contenu scrollable */}
          <div className="flex-1 overflow-y-auto p-8 pt-10">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="flex justify-center mb-6"
            >
              <div className={`p-4 rounded-full bg-white shadow-lg ${style.iconColor}`}>
                <Icon className="h-12 w-12" />
              </div>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-4"
            >
              {currentAnnouncement.title}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-base sm:text-lg text-gray-700 text-center mb-6 leading-relaxed whitespace-pre-line"
            >
              {currentAnnouncement.message}
            </motion.p>
          </div>

          {/* Bouton et compteur fixes en bas */}
          <div className={`border-t border-gray-200 p-6 ${style.bg}`}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex justify-center mb-4"
            >
              <button
                onClick={handleClose}
                className={`px-6 py-3 ${style.buttonBg} text-white font-semibold rounded-lg shadow-md hover:shadow-xl transition-all transform hover:scale-105 active:scale-95`}
              >
                Compris !
              </button>
            </motion.div>

            {unviewedAnnouncements.length > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-center text-sm text-gray-600"
              >
                {currentIndex + 1} / {unviewedAnnouncements.length} annonces
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
