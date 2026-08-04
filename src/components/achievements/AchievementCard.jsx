import React from 'react';
import { motion } from 'framer-motion';

export function AchievementCard({ achievement, unlocked = false, progress = 0 }) {
  const data = achievement.achievement_data || achievement;
  const icon = data.icon || achievement.icon || '🏆';
  const name = data.name || achievement.name;
  const description = data.description || achievement.description;
  const points = data.points || achievement.points || 0;
  const requirementValue = achievement.requirement_value || 100;

  const progressPercent = Math.min(100, (progress / requirementValue) * 100);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative overflow-hidden rounded-lg border-2 p-4 transition-all ${
        unlocked
          ? 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-lg'
          : 'border-gray-300 bg-gray-50 opacity-60'
      }`}
    >
      {unlocked && (
        <div className="absolute top-2 right-2">
          <span className="text-xs font-bold text-yellow-600">✓ DÉBLOQUÉ</span>
        </div>
      )}

      <div className="flex items-start gap-3">
        <div className={`text-4xl ${unlocked ? 'animate-pulse' : 'grayscale'}`}>
          {icon}
        </div>

        <div className="flex-1">
          <h3 className={`font-bold ${unlocked ? 'text-gray-900' : 'text-gray-600'}`}>
            {name}
          </h3>
          <p className={`text-sm ${unlocked ? 'text-gray-700' : 'text-gray-500'}`}>
            {description}
          </p>

          {!unlocked && progress > 0 && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progression</span>
                <span>{progress} / {requirementValue}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs font-semibold text-blue-600">
              +{points} points
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
