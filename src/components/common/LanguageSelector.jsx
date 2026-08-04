import React from 'react';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { LanguageIcon } from '@heroicons/react/24/outline';

export function LanguageSelector() {
  const { language, changeLanguage } = useTranslation();

  const languages = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'he', name: 'עברית', flag: '🇮🇱' }
  ];

  const currentLanguage = languages.find(lang => lang.code === language);

  return (
    <div className="relative group">
      <button
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
        title="Changer de langue / שנה שפה"
      >
        <LanguageIcon className="h-5 w-5 text-gray-600" />
        <span className="text-sm font-medium">{currentLanguage?.flag}</span>
      </button>

      <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
              language === lang.code ? 'bg-blue-50' : ''
            }`}
          >
            <span className="text-xl">{lang.flag}</span>
            <span className={`text-sm ${language === lang.code ? 'font-semibold text-blue-600' : 'text-gray-700'}`}>
              {lang.name}
            </span>
            {language === lang.code && (
              <span className="mr-auto text-blue-600">✓</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
