import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useHazara } from '../../hooks/useHazara';
import { motion } from 'framer-motion';
import {
  ClockIcon,
  BookOpenIcon,
  CheckCircleIcon,
  AcademicCapIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const revisionLabels = {
  1: { label: '2ème fois', description: 'Révision immédiate', color: 'bg-blue-50 border-blue-200 text-blue-800' },
  2: { label: 'Après 1 semaine', description: 'Première révision', color: 'bg-green-50 border-green-200 text-green-800' },
  3: { label: 'Après 1 mois', description: 'Deuxième révision', color: 'bg-yellow-50 border-yellow-200 text-yellow-800' },
  4: { label: 'Après 2 mois', description: 'Troisième révision', color: 'bg-orange-50 border-orange-200 text-orange-800' },
  5: { label: 'Après 3 mois', description: 'Révision finale', color: 'bg-purple-50 border-purple-200 text-purple-800' }
};

export function HazaraReminders() {
  const navigate = useNavigate();
  const {
    todayReminders,
    markRevisionCompleted,
    isMarkingRevision,
    settings,
    toggleHazaraForLesson,
    isTogglingHazara
  } = useHazara();

  if (!settings?.hazara_enabled || !todayReminders?.length) {
    return null;
  }

  const handleMarkCompleted = async (scheduleId, revisionNumber) => {
    try {
      const isComplete = await markRevisionCompleted({ scheduleId, revisionNumber });
      
      if (isComplete) {
        toast.success('🎉 Hazara terminée ! Ce cours est maintenant mémorisé selon la méthode du Rav Meir Mazouz');
      } else {
        toast.success(`✅ Révision ${revisionNumber} terminée !`);
      }
    } catch (error) {
      console.error('Error marking revision completed:', error);
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleLessonClick = (lessonId) => {
    navigate(`/lesson/${lessonId}`);
  };

  const handleCancelRevision = async (lessonId, lessonName) => {
    if (!confirm(`Voulez-vous vraiment annuler toutes les révisions Hazara pour "${lessonName}" ?\n\nCette action supprimera le planning de révision pour ce cours.`)) {
      return;
    }

    try {
      await toggleHazaraForLesson({ lessonId, disable: true });
      toast.success('Révisions annulées pour ce cours');
    } catch (error) {
      console.error('Error canceling revision:', error);
      toast.error('Erreur lors de l\'annulation');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-l-4 border-indigo-500">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <ClockIcon className="h-6 w-6 mr-2 text-indigo-600" />
          Hazara - Révisions du jour
          <span className="ml-2 bg-indigo-100 text-indigo-800 text-sm px-2 py-1 rounded-full">
            {todayReminders.length}
          </span>
        </h2>
        <div className="text-sm text-gray-600">
          <AcademicCapIcon className="h-4 w-4 inline mr-1" />
          Méthode du Rav Meir Mazouz
        </div>
      </div>

      <div className="mb-4 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
        <p className="text-sm text-indigo-800">
          <strong>Méthode de mémorisation :</strong> Étudiez chaque cours 2 fois initialement, 
          puis révisez après 1 semaine, 1 mois, 2 mois et 3 mois pour une mémorisation durable.
        </p>
      </div>

      <div className="space-y-4">
        {todayReminders.map((reminder, index) => {
          const revisionInfo = revisionLabels[reminder.revision_number] || revisionLabels[1];
          
          return (
            <motion.div
              key={reminder.schedule_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border rounded-lg p-4 ${revisionInfo.color}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpenIcon className="h-5 w-5" />
                    <h3 
                      className="font-medium cursor-pointer hover:underline"
                      onClick={() => handleLessonClick(reminder.lesson_id)}
                    >
                      {reminder.lesson_name}
                    </h3>
                  </div>
                  
                  <p className="text-sm opacity-80 mb-2">
                    {reminder.book_name}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-medium">
                      {revisionInfo.label}
                    </span>
                    <span className="opacity-75">
                      {revisionInfo.description}
                    </span>
                    {reminder.days_since_initial && (
                      <span className="opacity-60">
                        ({reminder.days_since_initial} jours depuis l'étude initiale)
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleLessonClick(reminder.lesson_id)}
                    className="px-3 py-2 text-sm font-medium bg-white border border-current rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Réviser
                  </button>

                  <button
                    onClick={() => handleMarkCompleted(reminder.schedule_id, reminder.revision_number)}
                    disabled={isMarkingRevision}
                    className="px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-1"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    {isMarkingRevision ? 'En cours...' : 'Terminé'}
                  </button>

                  <button
                    onClick={() => handleCancelRevision(reminder.lesson_id, reminder.lesson_name)}
                    disabled={isTogglingHazara}
                    className="px-3 py-2 text-sm font-medium text-red-600 bg-white border border-red-300 rounded-md hover:bg-red-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors flex items-center justify-center gap-1"
                    title="Annuler toutes les révisions pour ce cours"
                  >
                    <XCircleIcon className="h-4 w-4" />
                    Annuler
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
