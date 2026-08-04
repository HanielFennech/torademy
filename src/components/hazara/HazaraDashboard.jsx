import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHazara } from '../../hooks/useHazara';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChartBarIcon, 
  BookOpenIcon, 
  CheckCircleIcon,
  ClockIcon,
  ChevronDownIcon,
  CalendarIcon,
  AcademicCapIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export function HazaraDashboard() {
  const navigate = useNavigate();
  const { 
    allSchedules, 
    disabledLessons,
    hazaraStats, 
    markRevisionCompleted, 
    toggleHazaraForLesson,
    isMarkingRevision,
    isTogglingHazara
  } = useHazara();
  const [showCompleted, setShowCompleted] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showDisabled, setShowDisabled] = useState(false);

  const filteredSchedules = React.useMemo(() => {
    let filtered = allSchedules;

    switch (selectedFilter) {
      case 'pending':
        filtered = allSchedules.filter(s => !s.is_complete);
        break;
      case 'completed':
        filtered = allSchedules.filter(s => s.is_complete);
        break;
      case 'urgent':
        // Révisions en retard ou dues aujourd'hui
        const today = new Date();
        filtered = allSchedules.filter(s => {
          if (s.is_complete) return false;
          
          const dates = [
            s.revision_1_date,
            s.revision_2_date,
            s.revision_3_date,
            s.revision_4_date,
            s.revision_5_date
          ];
          
          const completed = [
            s.revision_1_completed,
            s.revision_2_completed,
            s.revision_3_completed,
            s.revision_4_completed,
            s.revision_5_completed
          ];

          return dates.some((date, index) => 
            !completed[index] && new Date(date) <= today
          );
        });
        break;
      default:
        filtered = allSchedules;
    }

    return filtered;
  }, [allSchedules, selectedFilter]);

  const getNextRevision = (schedule) => {
    const revisions = [
      { date: schedule.revision_1_date, completed: schedule.revision_1_completed, number: 1 },
      { date: schedule.revision_2_date, completed: schedule.revision_2_completed, number: 2 },
      { date: schedule.revision_3_date, completed: schedule.revision_3_completed, number: 3 },
      { date: schedule.revision_4_date, completed: schedule.revision_4_completed, number: 4 },
      { date: schedule.revision_5_date, completed: schedule.revision_5_completed, number: 5 }
    ];

    return revisions.find(r => !r.completed);
  };

  const getCompletedRevisionsCount = (schedule) => {
    return [
      schedule.revision_1_completed,
      schedule.revision_2_completed,
      schedule.revision_3_completed,
      schedule.revision_4_completed,
      schedule.revision_5_completed
    ].filter(Boolean).length;
  };

  const handleMarkCompleted = async (scheduleId, revisionNumber) => {
    try {
      await markRevisionCompleted({ scheduleId, revisionNumber });
    } catch (error) {
      console.error('Error marking revision completed:', error);
    }
  };

  const handleToggleHazara = async (lessonId, disable) => {
    try {
      await toggleHazaraForLesson({ lessonId, disable });
      toast.success(disable ? 'Hazara désactivée pour ce cours' : 'Hazara réactivée pour ce cours');
    } catch (error) {
      console.error('Error toggling hazara:', error);
      toast.error('Erreur lors de la modification');
    }
  };

  if (!allSchedules?.length) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-8 text-center">
        <AcademicCapIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune Hazara en cours</h3>
        <p className="text-gray-600">
          Terminez vos premiers cours pour commencer votre programme de révision Hazara
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <ChartBarIcon className="h-6 w-6 mr-2" />
          Tableau de bord Hazara
        </h2>
        
        {/* Filtres */}
        <div className="flex gap-2">
          {[
            { value: 'all', label: 'Tous' },
            { value: 'urgent', label: 'Urgents' },
            { value: 'pending', label: 'En cours' },
            { value: 'completed', label: 'Terminés' }
          ].map(filter => (
            <button
              key={filter.value}
              onClick={() => setSelectedFilter(filter.value)}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                selectedFilter === filter.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
          <button
            onClick={() => setShowDisabled(!showDisabled)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
              showDisabled
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Désactivés ({disabledLessons.length})
          </button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <p className="text-2xl font-bold text-blue-900">{hazaraStats.total}</p>
          <p className="text-sm text-blue-700">Total cours</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <p className="text-2xl font-bold text-green-900">{hazaraStats.completed}</p>
          <p className="text-sm text-green-700">Hazara terminées</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <p className="text-2xl font-bold text-orange-900">{hazaraStats.inProgress}</p>
          <p className="text-sm text-orange-700">En cours</p>
        </div>
      </div>

      {/* Liste des plannings */}
      <div className="space-y-4">
        {/* Cours avec Hazara désactivée */}
        {showDisabled && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Cours avec Hazara désactivée
            </h3>
            {disabledLessons.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                Aucun cours avec Hazara désactivée
              </div>
            ) : (
              <div className="space-y-2">
                {disabledLessons.map((disabled) => (
                  <div
                    key={disabled.lesson_id}
                    className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {disabled.lesson?.name}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {disabled.lesson?.book?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Désactivée le {format(new Date(disabled.disabled_at), 'dd MMM yyyy', { locale: fr })}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleHazara(disabled.lesson_id, false)}
                      disabled={isTogglingHazara}
                      className="px-3 py-2 text-sm font-medium text-green-600 bg-green-50 border border-green-200 rounded-md hover:bg-green-100 disabled:opacity-50"
                    >
                      Réactiver
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {filteredSchedules.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>Aucun résultat pour le filtre sélectionné</p>
          </div>
        ) : (
          filteredSchedules.map((schedule, index) => {
            const nextRevision = getNextRevision(schedule);
            const completedCount = getCompletedRevisionsCount(schedule);
            const progressPercentage = (completedCount / 5) * 100;
            
            return (
              <motion.div
                key={schedule.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`border rounded-lg p-4 ${
                  schedule.is_complete 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpenIcon className="h-5 w-5 text-gray-600" />
                      <h3 
                        className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                        onClick={() => navigate(`/lesson/${schedule.lesson_id}`)}
                      >
                        {schedule.lesson?.name}
                      </h3>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      {schedule.lesson?.book?.name}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      <span>
                        Étude initiale : {format(new Date(schedule.initial_completion_date), 'dd MMM yyyy', { locale: fr })}
                      </span>
                      <span>
                        Progression : {completedCount}/5 révisions
                      </span>
                    </div>

                    {/* Barre de progression */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                      <motion.div
                        className={`h-2 rounded-full ${
                          schedule.is_complete ? 'bg-green-500' : 'bg-blue-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercentage}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>

                    {/* Prochaine révision */}
                    {nextRevision && !schedule.is_complete && (
                      <div className="flex items-center gap-2 text-sm">
                        <CalendarIcon className="h-4 w-4 text-orange-500" />
                        <span className="text-gray-700">
                          Prochaine révision : {format(new Date(nextRevision.date), 'dd MMM yyyy', { locale: fr })}
                          {new Date(nextRevision.date) <= new Date() && (
                            <span className="ml-2 text-red-600 font-medium">• En retard</span>
                          )}
                        </span>
                      </div>
                    )}

                    {schedule.is_complete && (
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckCircleIcon className="h-4 w-4" />
                        <span className="font-medium">Hazara terminée - Cours mémorisé !</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleHazara(schedule.lesson_id, true)}
                      disabled={isTogglingHazara}
                      className="px-2 py-1 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded hover:bg-red-100 disabled:opacity-50"
                      title="Désactiver la Hazara pour ce cours"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                    
                    {nextRevision && !schedule.is_complete && (
                      <button
                        onClick={() => handleMarkCompleted(schedule.id, nextRevision.number)}
                        disabled={isMarkingRevision}
                        className="px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors"
                      >
                        Révision {nextRevision.number} terminée
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}