// Translation service for automatic Hebrew translation

// Torah/Jewish terms map for accurate translations
const torahTermsMap = {
  'Bereshit': 'בראשית',
  'Genesis': 'בראשית',
  'Shemot': 'שמות',
  'Exodus': 'שמות',
  'Vayikra': 'ויקרא',
  'Leviticus': 'ויקרא',
  'Bamidbar': 'במדבר',
  'Numbers': 'במדבר',
  'Devarim': 'דברים',
  'Deuteronomy': 'דברים',
  'Torah': 'תורה',
  'Tanakh': 'תנ"ך',
  'Talmud': 'תלמוד',
  'Mishnah': 'משנה',
  'Gemara': 'גמרא',
  'Rashi': 'רש"י',
  'Ramban': 'רמב"ן',
  'Rambam': 'רמב"ם',
  'Lesson': 'שיעור',
  'Chapter': 'פרק',
  'Book': 'ספר',
  'Course': 'קורס',
  'Study': 'לימוד',
  'Learn': 'ללמוד',
  'Rabbi': 'רב',
  'Rav': 'רב',
  'Shiur': 'שיעור',
  'Parasha': 'פרשה',
  'Halacha': 'הלכה',
  'Mitzvah': 'מצווה',
  'Mitzvot': 'מצוות'
};

// Cache for translations to avoid repeated API calls
const translationCache = new Map();

/**
 * Get translation from cache or translate
 */
function getCachedTranslation(text, targetLang) {
  const cacheKey = `${text}_${targetLang}`;
  return translationCache.get(cacheKey);
}

/**
 * Save translation to cache
 */
function setCachedTranslation(text, targetLang, translation) {
  const cacheKey = `${text}_${targetLang}`;
  translationCache.set(cacheKey, translation);
}

/**
 * Translate using MyMemory Translation API (free, no API key required)
 */
async function translateWithAPI(text, sourceLang = 'fr', targetLang = 'he') {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.responseData && data.responseData.translatedText) {
      return data.responseData.translatedText;
    }

    throw new Error('Translation failed');
  } catch (error) {
    console.warn('API translation failed, using fallback:', error);
    return fallbackTranslate(text);
  }
}

/**
 * Fallback translation using Torah terms map
 */
function fallbackTranslate(text) {
  if (!text) return text;

  // Check if exact match in map
  if (torahTermsMap[text]) {
    return torahTermsMap[text];
  }

  // Try to find partial matches
  let result = text;
  for (const [english, hebrew] of Object.entries(torahTermsMap)) {
    const regex = new RegExp(`\\b${english}\\b`, 'gi');
    result = result.replace(regex, hebrew);
  }

  // If no translation found, return original text
  return result;
}

/**
 * Translate text to Hebrew synchronously using Torah terms map
 * For longer texts or descriptions, use translateToHebrewAsync
 */
export function translateToHebrew(text) {
  if (!text || typeof text !== 'string') return text;

  // Check cache first
  const cached = getCachedTranslation(text, 'he');
  if (cached) return cached;

  // Use fallback translation (Torah terms map)
  const translated = fallbackTranslate(text);

  // Cache the result
  setCachedTranslation(text, 'he', translated);

  return translated;
}

/**
 * Translate text to Hebrew asynchronously using API
 * Use this for longer texts or when you can await the result
 */
export async function translateToHebrewAsync(text) {
  if (!text || typeof text !== 'string') return text;

  // Check cache first
  const cached = getCachedTranslation(text, 'he');
  if (cached) return cached;

  try {
    // Check if it's a known Torah term first (more accurate)
    const torahTermTranslation = torahTermsMap[text];
    if (torahTermTranslation) {
      setCachedTranslation(text, 'he', torahTermTranslation);
      return torahTermTranslation;
    }

    // Use API translation for general text
    const translated = await translateWithAPI(text, 'fr', 'he');

    // Cache the result
    setCachedTranslation(text, 'he', translated);

    return translated;
  } catch (error) {
    console.error('Translation error:', error);
    return text;
  }
}

/**
 * Translate multiple texts in batch
 */
export async function translateBatch(texts) {
  if (!Array.isArray(texts)) return [];

  return Promise.all(
    texts.map(text => translateToHebrew(text))
  );
}

/**
 * Check if text appears to be Hebrew
 */
export function isHebrew(text) {
  if (!text) return false;
  const hebrewRegex = /[\u0590-\u05FF]/;
  return hebrewRegex.test(text);
}

/**
 * Add custom translation to the map
 */
export function addTranslation(english, hebrew) {
  torahTermsMap[english] = hebrew;
}

/**
 * Clear translation cache
 */
export function clearTranslationCache() {
  translationCache.clear();
}
