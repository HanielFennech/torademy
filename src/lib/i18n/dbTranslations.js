import { translateToHebrew, isHebrew } from '../services/translationService';

// Utility functions for database translations

/**
 * Get translated field value based on current language
 * Automatically translates to Hebrew if _he column is empty
 * @param {Object} item - Database item with translation fields
 * @param {string} field - Field name (e.g., 'name', 'description')
 * @param {string} language - Current language ('fr' or 'he')
 * @returns {string} Translated value or fallback to French
 */
export function getTranslatedField(item, field, language) {
  if (!item) return '';

  if (language === 'he') {
    const hebrewField = `${field}_he`;
    const hebrewValue = item[hebrewField];

    // If Hebrew translation exists in DB, use it
    if (hebrewValue) {
      return hebrewValue;
    }

    // Otherwise, check if French text is already Hebrew
    const frenchValue = item[field] || '';
    if (isHebrew(frenchValue)) {
      return frenchValue;
    }

    // Auto-translate French to Hebrew
    // Note: This returns a transliterated version for now
    // In production, this would call a real translation API
    return translateToHebrew(frenchValue);
  }

  return item[field] || '';
}

/**
 * Get translated name
 */
export function getTranslatedName(item, language) {
  return getTranslatedField(item, 'name', language);
}

/**
 * Get translated description
 */
export function getTranslatedDescription(item, language) {
  return getTranslatedField(item, 'description', language);
}

/**
 * Get translated summary
 */
export function getTranslatedSummary(item, language) {
  return getTranslatedField(item, 'summary', language);
}

/**
 * Get translated text
 */
export function getTranslatedText(item, language) {
  return getTranslatedField(item, 'text', language);
}

/**
 * Get translated bio (for authors)
 */
export function getTranslatedBio(item, language) {
  return getTranslatedField(item, 'bio', language);
}

/**
 * Translate an entire object by creating a new object with translated fields
 * @param {Object} item - Database item
 * @param {string} language - Current language
 * @param {Array<string>} fields - Fields to translate
 * @returns {Object} New object with translated fields
 */
export function translateObject(item, language, fields = ['name', 'description', 'summary', 'text']) {
  if (!item) return item;

  const translated = { ...item };

  fields.forEach(field => {
    if (item[field] !== undefined) {
      translated[field] = getTranslatedField(item, field, language);
    }
  });

  return translated;
}

/**
 * Translate an array of objects
 * @param {Array} items - Array of database items
 * @param {string} language - Current language
 * @param {Array<string>} fields - Fields to translate
 * @returns {Array} Array of translated objects
 */
export function translateArray(items, language, fields) {
  if (!items || !Array.isArray(items)) return items;
  return items.map(item => translateObject(item, language, fields));
}
