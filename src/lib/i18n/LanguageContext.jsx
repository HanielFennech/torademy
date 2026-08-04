import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from './translations';
import { extendedTranslations } from './extendedTranslations';
import { supabase } from '../supabase/client';

// Merge all translations
const allTranslations = {
  fr: { ...translations.fr, ...extendedTranslations.fr },
  he: { ...translations.he, ...extendedTranslations.he }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'fr';
  });
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserLanguage(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserLanguage(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserLanguage = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('language')
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && data?.language) {
        setLanguage(data.language);
      }
    } catch (err) {
      console.error('Error loading user language:', err);
    }
  };

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key) => {
    const keys = key.split('.');
    let value = allTranslations[language];

    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) break;
    }

    return value || key;
  };

  const changeLanguage = async (lang) => {
    setLanguage(lang);

    if (user) {
      try {
        const { error } = await supabase
          .from('user_settings')
          .upsert({
            user_id: user.id,
            language: lang
          }, {
            onConflict: 'user_id'
          });

        if (error) {
          console.error('Error saving language preference:', error);
        }
      } catch (err) {
        console.error('Error saving language preference:', err);
      }
    }
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within LanguageProvider');
  }
  return context;
}
