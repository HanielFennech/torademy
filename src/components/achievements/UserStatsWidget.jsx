import React from 'react';
import { useUserStats } from '../../hooks/useUserStats';
import { useAuth } from '../../lib/auth/AuthContext';

export function UserStatsWidget() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useUserStats(user?.id);

  if (isLoading || !stats) {
    return null;
  }

  const levelProgress = ((stats.total_points % 100) / 100) * 100;
  const pointsToNextLevel = 100 - (stats.total_points % 100);

  const statItems = [
    {
      icon: '🎓',
      label: 'Cours complétés',
      value: stats.total_lessons_completed,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      icon: '🔥',
      label: 'Série actuelle',
      value: `${stats.current_streak_days} jours`,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      icon: '💎',
      label: 'Meilleure série',
      value: `${stats.longest_streak_days} jours`,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      icon: '📚',
      label: 'Livres terminés',
      value: stats.books_completed,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">
              Niveau {stats.level}
            </h3>
            <p className="text-sm text-gray-600">
              {stats.total_points} points totaux
            </p>
          </div>
          <div className="text-5xl">🏆</div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progression vers niveau {stats.level + 1}</span>
            <span>{pointsToNextLevel} points restants</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {statItems.map((item, index) => (
          <div
            key={index}
            className={`${item.bg} rounded-lg p-4 transition-transform hover:scale-105`}
          >
            <div className="flex items-center gap-3">
              <div className="text-3xl">{item.icon}</div>
              <div>
                <p className={`text-2xl font-bold ${item.color}`}>
                  {item.value}
                </p>
                <p className="text-xs text-gray-600">{item.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
