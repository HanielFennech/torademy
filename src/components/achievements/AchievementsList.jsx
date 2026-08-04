import React, { useState } from 'react';
import { useUserAchievements, useAllAchievements, useUserStats } from '../../hooks/useUserStats';
import { useAuth } from '../../lib/auth/AuthContext';
import { AchievementCard } from './AchievementCard';

export function AchievementsList() {
  const { user } = useAuth();
  const { data: userStats } = useUserStats(user?.id);
  const { data: userAchievements = [], isLoading: loadingUserAchievements } = useUserAchievements(user?.id);
  const { data: allAchievements = [], isLoading: loadingAllAchievements } = useAllAchievements();

  const [filter, setFilter] = useState('all');

  const unlockedKeys = new Set(userAchievements.map(a => a.achievement_type));

  const filteredAchievements = allAchievements.filter(achievement => {
    if (filter === 'all') return true;
    if (filter === 'unlocked') return unlockedKeys.has(achievement.key);
    if (filter === 'locked') return !unlockedKeys.has(achievement.key);
    return achievement.category === filter;
  });

  const getProgress = (achievement) => {
    if (!userStats) return 0;

    switch (achievement.category) {
      case 'study':
        return userStats.total_lessons_completed;
      case 'streak':
        return userStats.current_streak_days;
      case 'milestone':
        if (achievement.key.startsWith('level_')) return userStats.level;
        if (achievement.key.startsWith('book')) return userStats.books_completed;
        return 0;
      default:
        return 0;
    }
  };

  if (loadingUserAchievements || loadingAllAchievements) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  const categories = [
    { key: 'all', label: 'Tous', icon: '🏆' },
    { key: 'unlocked', label: 'Débloqués', icon: '✓' },
    { key: 'locked', label: 'Verrouillés', icon: '🔒' },
    { key: 'study', label: 'Étude', icon: '📚' },
    { key: 'streak', label: 'Séries', icon: '🔥' },
    { key: 'milestone', label: 'Jalons', icon: '🎯' },
    { key: 'social', label: 'Social', icon: '👥' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat.key}
            onClick={() => setFilter(cat.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === cat.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map(achievement => {
          const unlocked = unlockedKeys.has(achievement.key);
          const progress = getProgress(achievement);

          return (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              unlocked={unlocked}
              progress={progress}
            />
          );
        })}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Aucun badge dans cette catégorie
        </div>
      )}
    </div>
  );
}
