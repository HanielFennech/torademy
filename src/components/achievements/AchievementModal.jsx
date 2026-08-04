import React from 'react';
import { Dialog } from '@headlessui/react';
import { motion } from 'framer-motion';
import { 
  TrophyIcon, 
  XMarkIcon,
  BookOpenIcon,
  StarIcon
} from '@heroicons/react/24/outline';

const achievementTypes = {
  book_completed: {
    title: 'Livre terminé !',
    description: 'Vous avez terminé tous les cours de ce livre',
    icon: BookOpenIcon,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    medal: '🥉' // Bronze medal
  },
  first_lesson: {
    title: 'Premier cours !',
    description: 'Vous avez terminé votre premier cours',
    icon: StarIcon,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    medal: '⭐'
  }
};

export function AchievementModal({ achievement, isOpen, onClose, bookName }) {
  if (!achievement || !isOpen) return null;

  const config = achievementTypes[achievement.achievement_type] || achievementTypes.book_completed;
  const IconComponent = config.icon;

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
          <div className={`${config.bgColor} ${config.borderColor} border-b p-6 text-center`}>
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="mx-auto w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-lg"
            >
              <div className="text-4xl">{config.medal}</div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Dialog.Title className={`text-2xl font-bold ${config.color} mb-2`}>
                {config.title}
              </Dialog.Title>
              <p className="text-gray-600">
                {config.description}
              </p>
              {bookName && (
                <p className="text-lg font-semibold text-gray-800 mt-2">
                  📚 {bookName}
                </p>
              )}
            </motion.div>
          </div>

          <div className="p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <p className="text-gray-600 mb-6">
                Félicitations ! Votre progression a été enregistrée dans votre profil.
              </p>
              
              <button
                onClick={onClose}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Continuer
              </button>
            </motion.div>
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}