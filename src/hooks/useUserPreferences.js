import { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth/AuthContext';

const defaultPreferences = {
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
};

export function useUserPreferences() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState(defaultPreferences);

  // Charger les préférences depuis localStorage
  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`userPrefs_${user.id}`);
      if (saved) {
        try {
          const parsedPrefs = JSON.parse(saved);
          setPreferences({ ...defaultPreferences, ...parsedPrefs });
        } catch (error) {
          console.error('Error loading user preferences:', error);
        }
      }
    }
  }, [user]);

  // Sauvegarder les préférences
  const updatePreference = (category, key, value) => {
    const newPrefs = {
      ...preferences,
      [category]: {
        ...preferences[category],
        [key]: value
      }
    };
    
    setPreferences(newPrefs);
    
    if (user) {
      localStorage.setItem(`userPrefs_${user.id}`, JSON.stringify(newPrefs));
    }
  };

  // Appliquer les préférences d'accessibilité au DOM
  useEffect(() => {
    const root = document.documentElement;
    
    if (preferences.accessibility.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    if (preferences.accessibility.largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
    
    if (preferences.accessibility.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [preferences.accessibility]);

  return {
    preferences,
    updatePreference
  };
}