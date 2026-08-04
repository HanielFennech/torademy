import React, { useState } from 'react';
import { useAuth } from '../../lib/auth/AuthContext';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CogIcon,
  BellIcon,
  EyeIcon,
  SpeakerWaveIcon,
  DevicePhoneMobileIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export function UserPreferences() {
  const { user } = useAuth();
  const { isEnabled, loading: timeTrackerLoading, toggleEnabled } = useTimeTracker();
  const [preferences, setPreferences] = useState({
    notifications: {
      sederYomiReminders: true,
      studyGroupUpdates: true,
      newLessons: false
    },
    display: {
      compactMode: false,
      showImages: true,
      autoplayAudio: false
    },
    accessibility: {
      highContrast: false,
      largeText: false,
      reducedMotion: false
    }
  });

  const [isExpanded, setIsExpanded] = useState(false);

  const handlePreferenceChange = (category, key, value) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
    
    // Sauvegarder dans localStorage pour la persistance
    const newPrefs = {
      ...preferences,
      [category]: {
        ...preferences[category],
        [key]: value
      }
    };
    localStorage.setItem(`userPrefs_${user.id}`, JSON.stringify(newPrefs));
  };

  // Charger les préférences depuis localStorage
  React.useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`userPrefs_${user.id}`);
      if (saved) {
        try {
          setPreferences(JSON.parse(saved));
        } catch (error) {
          console.error('Error loading user preferences:', error);
        }
      }
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <CogIcon className="h-6 w-6 mr-2" />
            Préférences
          </h2>
          {!isExpanded && (
            <p className="text-sm text-gray-500 mt-1">
              {isEnabled ? '✓ Suivi de temps activé' : 'Notifications, affichage, suivi de temps...'}
            </p>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          {isExpanded ? 'Réduire' : 'Configurer'}
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-6"
          >
            {/* Time Tracker */}
            <div>
              <h3 className="flex items-center text-lg font-medium text-gray-900 mb-3">
                <ClockIcon className="h-5 w-5 mr-2" />
                Suivi de Temps (Heshbon)
              </h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <div className="flex-1">
                    <span className="text-sm text-gray-700 font-medium">Activer le suivi de temps</span>
                    <p className="text-xs text-gray-500 mt-1">
                      Suivez automatiquement votre temps d'étude Torah et vos activités quotidiennes
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    disabled={timeTrackerLoading}
                    onChange={async (e) => {
                      try {
                        await toggleEnabled(e.target.checked);
                        toast.success(
                          e.target.checked
                            ? 'Suivi de temps activé'
                            : 'Suivi de temps désactivé'
                        );
                      } catch (err) {
                        toast.error('Erreur lors de la mise à jour');
                      }
                    }}
                    className="h-4 w-4 text-blue-600 rounded ml-4"
                  />
                </label>
              </div>
            </div>

            {/* Notifications */}
            <div>
              <h3 className="flex items-center text-lg font-medium text-gray-900 mb-3">
                <BellIcon className="h-5 w-5 mr-2" />
                Notifications
              </h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Rappels Seder Yomi</span>
                  <input
                    type="checkbox"
                    checked={preferences.notifications.sederYomiReminders}
                    onChange={(e) => handlePreferenceChange('notifications', 'sederYomiReminders', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Mises à jour des groupes d'étude</span>
                  <input
                    type="checkbox"
                    checked={preferences.notifications.studyGroupUpdates}
                    onChange={(e) => handlePreferenceChange('notifications', 'studyGroupUpdates', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Nouveaux cours</span>
                  <input
                    type="checkbox"
                    checked={preferences.notifications.newLessons}
                    onChange={(e) => handlePreferenceChange('notifications', 'newLessons', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
              </div>
            </div>

            {/* Affichage */}
            <div>
              <h3 className="flex items-center text-lg font-medium text-gray-900 mb-3">
                <EyeIcon className="h-5 w-5 mr-2" />
                Affichage
              </h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Mode compact</span>
                  <input
                    type="checkbox"
                    checked={preferences.display.compactMode}
                    onChange={(e) => handlePreferenceChange('display', 'compactMode', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Afficher les images</span>
                  <input
                    type="checkbox"
                    checked={preferences.display.showImages}
                    onChange={(e) => handlePreferenceChange('display', 'showImages', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Lecture automatique audio</span>
                  <input
                    type="checkbox"
                    checked={preferences.display.autoplayAudio}
                    onChange={(e) => handlePreferenceChange('display', 'autoplayAudio', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
              </div>
            </div>

            {/* Accessibilité */}
            <div>
              <h3 className="flex items-center text-lg font-medium text-gray-900 mb-3">
                <DevicePhoneMobileIcon className="h-5 w-5 mr-2" />
                Accessibilité
              </h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Contraste élevé</span>
                  <input
                    type="checkbox"
                    checked={preferences.accessibility.highContrast}
                    onChange={(e) => handlePreferenceChange('accessibility', 'highContrast', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Texte agrandie</span>
                  <input
                    type="checkbox"
                    checked={preferences.accessibility.largeText}
                    onChange={(e) => handlePreferenceChange('accessibility', 'largeText', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Réduire les animations</span>
                  <input
                    type="checkbox"
                    checked={preferences.accessibility.reducedMotion}
                    onChange={(e) => handlePreferenceChange('accessibility', 'reducedMotion', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs text-gray-500">
                Vos préférences sont sauvegardées automatiquement dans votre navigateur.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}