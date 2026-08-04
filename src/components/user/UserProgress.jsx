import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../lib/auth/AuthContext';
import { motion } from 'framer-motion';
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon, 
  CalendarIcon,
  BookOpenIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  startOfYear, 
  endOfYear, 
  eachDayOfInterval,
  subDays,
  subMonths,
  subYears
} from 'date-fns';
import { fr } from 'date-fns/locale';

export function UserProgress() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustomDates, setShowCustomDates] = useState(false);

  // Calculer les dates selon la période sélectionnée
  const getDateRange = () => {
    const now = new Date();
    
    switch (selectedPeriod) {
      case 'week':
        return {
          start: startOfWeek(now, { weekStartsOn: 1 }),
          end: endOfWeek(now, { weekStartsOn: 1 })
        };
      case 'month':
        return {
          start: startOfMonth(now),
          end: endOfMonth(now)
        };
      case 'year':
        return {
          start: startOfYear(now),
          end: endOfYear(now)
        };
      case 'custom':
        if (customStartDate && customEndDate) {
          return {
            start: new Date(customStartDate),
            end: new Date(customEndDate)
          };
        }
        // Fallback à la semaine si dates custom invalides
        return {
          start: startOfWeek(now, { weekStartsOn: 1 }),
          end: endOfWeek(now, { weekStartsOn: 1 })
        };
      default:
        return {
          start: startOfWeek(now, { weekStartsOn: 1 }),
          end: endOfWeek(now, { weekStartsOn: 1 })
        };
    }
  };

  const { start: startDate, end: endDate } = getDateRange();

  // Récupérer la progression pour la période sélectionnée
  const { data: periodProgress = [] } = useQuery({
    queryKey: ['userPeriodProgress', user?.id, selectedPeriod, customStartDate, customEndDate],
    queryFn: async () => {
      if (!user) return [];

      const days = eachDayOfInterval({ start: startDate, end: endDate });
      
      const progressData = await Promise.all(
        days.map(async (day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          
          // Seder Yomi pour ce jour
          const { data: sederYomiProgress } = await supabase
            .rpc('get_lessons_by_date', {
              user_id_param: user.id,
              target_date: dateStr
            });

          const completedCount = sederYomiProgress?.filter(lesson => lesson.completed).length || 0;
          const totalCount = sederYomiProgress?.length || 0;

          return {
            date: day,
            completed: completedCount,
            total: totalCount,
            percentage: totalCount > 0 ? (completedCount / totalCount) * 100 : 0
          };
        })
      );

      return progressData;
    },
    enabled: !!user
  });

  // Statistiques pour la période sélectionnée
  const { data: periodStats } = useQuery({
    queryKey: ['userPeriodStats', user?.id, selectedPeriod, customStartDate, customEndDate],
    queryFn: async () => {
      if (!user) return null;

      // Compter les cours Seder Yomi complétés dans la période
      const { data: periodSederYomi } = await supabase
        .from('seder_yomi_progress')
        .select('id')
        .eq('subscription_id', user.id)
        .gte('completed_at', startDate.toISOString())
        .lte('completed_at', endDate.toISOString());

      // Compter les cours généraux complétés dans la période
      const { data: periodLessons } = await supabase
  .from('user_lesson_progress')
  .select('lesson_id') // ou '*' si tu veux
  .eq('user_id', user.id)
  .gte('completed_at', startDate.toISOString())
  .lte('completed_at', endDate.toISOString());

      return {
        sederYomiCompleted: periodSederYomi?.length || 0,
        lessonsCompleted: periodLessons?.length || 0,
        totalCompleted: (periodSederYomi?.length || 0) + (periodLessons?.length || 0)
      };
    },
    enabled: !!user
  });

  // Statistiques globales
  const { data: globalStats } = useQuery({
    queryKey: ['userGlobalStats', user?.id],
    queryFn: async () => {
      if (!user) return null;

      // Total des cours Seder Yomi complétés
      const { data: totalSederYomi } = await supabase
        .from('seder_yomi_progress')
        .select('id')
        .eq('subscription_id', user.id);

      // Streak actuel (jours consécutifs)
      const { data: recentProgress } = await supabase
        .from('seder_yomi_progress')
        .select('completed_at')
        .eq('subscription_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(30);

      let currentStreak = 0;
      if (recentProgress?.length > 0) {
        const today = new Date();
        const progressDates = recentProgress.map(p => 
          format(new Date(p.completed_at), 'yyyy-MM-dd')
        );
        
        // Compter les jours consécutifs depuis aujourd'hui
        for (let i = 0; i < 30; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() - i);
          const dateStr = format(checkDate, 'yyyy-MM-dd');
          
          if (progressDates.includes(dateStr)) {
            currentStreak++;
          } else {
            break;
          }
        }
      }

      return {
        totalCompleted: totalSederYomi?.length || 0,
        currentStreak
      };
    },
    enabled: !!user
  });

  const periods = [
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'year', label: 'Cette année' },
    { value: 'custom', label: 'Période personnalisée' }
  ];

  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
    setShowCustomDates(period === 'custom');
  };

  if (!user) return null;

  const maxProgress = Math.max(...periodProgress.map(day => day.percentage), 1);
  const periodLabel = periods.find(p => p.value === selectedPeriod)?.label || 'Période sélectionnée';

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <ChartBarIcon className="h-6 w-6 mr-2" />
        Ma progression
      </h2>

      {/* Sélecteur de période */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {periods.map(period => (
            <button
              key={period.value}
              onClick={() => handlePeriodChange(period.value)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                selectedPeriod === period.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>

        {/* Dates personnalisées */}
        {showCustomDates && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de début
              </label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de fin
              </label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </motion.div>
        )}
      </div>
      {/* Statistiques globales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <ArrowTrendingUpIcon className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-blue-900">
            {globalStats?.totalCompleted || 0}
          </p>
          <p className="text-sm text-blue-700">Cours terminés (total)</p>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <CalendarIcon className="h-8 w-8 text-orange-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-orange-900">
            {globalStats?.currentStreak || 0}
          </p>
          <p className="text-sm text-orange-700">Jours d'étude consécutifs</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <BookOpenIcon className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-green-900">
            {periodStats?.totalCompleted || 0}
          </p>
          <p className="text-sm text-green-700">{periodLabel}</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <ChartBarIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-purple-900">
            {periodStats?.sederYomiCompleted || 0}
          </p>
          <p className="text-sm text-purple-700">Seder Yomi</p>
        </div>
      </div>

      {/* Graphique de progression hebdomadaire */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Progression - {periodLabel}
        </h3>
        <div className="flex items-end justify-between gap-1 h-32 overflow-x-auto">
          {periodProgress.map((day, index) => (
            <motion.div
              key={index}
              initial={{ height: 0 }}
              animate={{ height: `${(day.percentage / maxProgress) * 100}%` }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="flex-1 min-w-[20px] bg-blue-500 rounded-t-md min-h-[4px] relative group"
              title={`${format(day.date, selectedPeriod === 'week' ? 'EEEE' : 'dd/MM', { locale: fr })} : ${day.completed}/${day.total} cours`}
            >
              <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {day.completed}/{day.total} cours
              </div>
            </motion.div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          {periodProgress.map((day, index) => {
            // Afficher seulement quelques labels pour éviter l'encombrement
            const shouldShowLabel = selectedPeriod === 'week' || 
              index % Math.max(1, Math.floor(periodProgress.length / 7)) === 0;
            
            return (
            <span key={index} className="flex-1 text-center">
              {shouldShowLabel ? format(day.date, selectedPeriod === 'week' ? 'EEE' : 'dd/MM', { locale: fr }) : ''}
            </span>
          )})}
        </div>
        
        {periodProgress.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <CalendarIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>Aucune donnée pour cette période</p>
          </div>
        )}
      </div>
    </div>
  );
}