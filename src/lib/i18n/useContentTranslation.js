import { useMemo } from 'react';
import { useTranslation } from './LanguageContext';
import { translateObject, translateArray } from './dbTranslations';

/**
 * Hook to translate content from database
 * Returns translated versions of database objects
 */
export function useContentTranslation() {
  const { language } = useTranslation();

  const translateItem = useMemo(() => {
    return (item, fields) => translateObject(item, language, fields);
  }, [language]);

  const translateItems = useMemo(() => {
    return (items, fields) => translateArray(items, language, fields);
  }, [language]);

  return {
    language,
    translateItem,
    translateItems
  };
}
