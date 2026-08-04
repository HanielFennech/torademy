import React from 'react';
import { useSederYomi } from '../../hooks/useSederYomi';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  CheckCircleIcon, 
  PlayIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  CalendarIcon 
} from '@heroicons/react/24/outline';
import { format, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';

export function SederYomiDashboard() {
  const navigate = useNavigate();
  const { 
    dateLessons, 
    selectedDate,
    markLessonCompleted, 
    isMarking,
    goToPreviousDay,
    goToNextDay,
    goToToday
  } = useSederYomi();

  const handleMarkCompleted = async (lessonId) => {
    try {
      await markLessonCompleted(lessonId);
      toast.success('Cours marqué comme terminé !');
    } catch (error) {
      console.error('Error marking lesson as completed:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleLessonClick = (lessonId) => {
    navigate(`/lesson/${lessonId}`);
  };

  const calculateProgress = () => {
    if (!dateLessons?.length) return 0;
    const completed = dateLessons.filter(lesson => lesson.completed).length;
    return Math.round((completed / dateLessons.length) * 100);
  };

  const progress = calculateProgress();
  const formattedDate = format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr });
  const isCurrentDay = isToday(selectedDate);

  if (!dateLessons?.length) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center max-w-xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-semibold">Seder Yomi</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousDay}
              className="p-2 rounded-full hover:bg-gray-100"
              aria-label="Jour précédent"
            >
              <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
            </button>
            
            <span className="text-gray-700 font-medium text-center min-w-[180px]">
              {formattedDate}
            </span>
            
            <button
              onClick={goToNextDay}
              className={`p-2 rounded-full ${!isCurrentDay ? 'hover:bg-gray-100' : 'text-gray-300 cursor-not-allowed'}`}
              disabled={isCurrentDay}
              aria-label="Jour suivant"
            >
              <ChevronRightIcon className="h-5 w-5 text-gray-600" />
            </button>
            
            {!isCurrentDay && (
              <button
                onClick={goToToday}
                className="ml-2 p-2 rounded-full hover:bg-gray-100"
                aria-label="Aujourd'hui"
              >
                <CalendarIcon className="h-5 w-5 text-blue-600" />
              </button>
            )}
          </div>
        </div>
        
        <p className="text-gray-600 max-w-sm mx-auto">
          Aucun cours pour {isCurrentDay ? "aujourd'hui" : "ce jour"}. 
          {isCurrentDay 
            ? "Revenez demain pour de nouveaux cours !" 
            : "Essayez un autre jour ou revenez à aujourd'hui."}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <h2 className="text-xl font-semibold text-center sm:text-left">
          {isCurrentDay ? "Votre Seder Yomi du jour" : "Seder Yomi"}
        </h2>
        
        <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap sm:flex-nowrap">
          <button
            onClick={goToPreviousDay}
            className="p-2 rounded-full hover:bg-gray-100"
            aria-label="Jour précédent"
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
          
          <span className="text-gray-700 font-medium min-w-[180px] text-center">
            {formattedDate}
          </span>
          
          <button
            onClick={goToNextDay}
            className={`p-2 rounded-full ${!isCurrentDay ? 'hover:bg-gray-100' : 'text-gray-300 cursor-not-allowed'}`}
            disabled={isCurrentDay}
            aria-label="Jour suivant"
          >
            <ChevronRightIcon className="h-5 w-5 text-gray-600" />
          </button>
          
          {!isCurrentDay && (
            <button
              onClick={goToToday}
              className="ml-2 p-2 rounded-full hover:bg-gray-100"
              aria-label="Aujourd'hui"
            >
              <CalendarIcon className="h-5 w-5 text-blue-600" />
            </button>
          )}
          
          <div className="ml-4 flex items-center gap-2 shrink-0">
            <div className="text-sm text-gray-600 select-none">
              {progress}% terminé
            </div>
            {progress === 100 ? (
              <CheckCircleIcon className="w-6 h-6 text-green-500" />
            ) : (
              <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex items-center justify-center">
                <div 
                  className="w-3 h-3 rounded-full bg-blue-500"
                  style={{ 
                    transform: `scale(${progress / 100})`,
                    transition: 'transform 0.3s ease'
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className="bg-blue-600 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
      
      <div className="space-y-4">
        {dateLessons.map((lesson) => (
          <motion.div
            key={lesson.lesson_id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border rounded-lg p-4 cursor-pointer transition-colors ${
              lesson.completed 
                ? 'bg-green-50 border-green-200' 
                : 'bg-white border-gray-200 hover:bg-gray-50'
            }`}
            onClick={() => handleLessonClick(lesson.lesson_id)}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-grow min-w-0">
                <div className="flex-shrink-0">
                  {lesson.completed ? (
                    <CheckCircleIcon className="w-6 h-6 text-green-500" />
                  ) : (
                    <PlayIcon className="w-6 h-6 text-blue-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium truncate">{lesson.lesson_name}</h3>
                  <p className="text-sm text-gray-600 truncate">{lesson.book_name}</p>
                </div>
              </div>
              
              {lesson.completed ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 whitespace-nowrap">
                  Terminé ✓
                </span>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkCompleted(lesson.lesson_id);
                  }}
                  disabled={isMarking}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 whitespace-nowrap"
                >
                  {isMarking ? 'En cours...' : 'Marquer comme terminé'}
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
