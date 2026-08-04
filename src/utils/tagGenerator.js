// Générateur automatique de tags intelligents pour les cours

// Mots-clés spécialisés pour identifier les sujets d'étude juive
const JEWISH_KEYWORDS = {
  // Traités du Talmud
  talmud: ['talmud', 'guemara', 'gemara', 'mishna', 'mishnah'],
  berakhot: ['berakhot', 'berachot', 'bénédictions', 'benedictions'],
  shabbat: ['shabbat', 'chabbat', 'sabbat'],
  eruvin: ['eruvin', 'erouvin'],
  pesahim: ['pesahim', 'pessahim', 'pessah', 'pesach'],
  roshHashana: ['rosh hashana', 'roch hachana', 'nouvel an'],
  yoma: ['yoma', 'kippour', 'yom kippour'],
  sukkah: ['sukkah', 'soukka', 'soukkot'],
  beitzah: ['beitzah', 'betza'],
  taanit: ['taanit', 'jeûne'],
  megillah: ['megillah', 'meguila', 'pourim'],
  moed: ['moed', 'fêtes'],
  
  // Ordres du Talmud
  zeraim: ['zeraim', 'zraim', 'graines'],
  nashim: ['nashim', 'femmes'],
  nezikin: ['nezikin', 'dommages'],
  kodashim: ['kodashim', 'sainteté'],
  taharot: ['taharot', 'puretés'],
  
  // Sujets halakhiques
  kashrut: ['kashrut', 'cacheroute', 'cacher', 'kasher'],
  tefillin: ['tefillin', 'phylactères'],
  mezuzah: ['mezuzah', 'mezouza'],
  tzitzit: ['tzitzit', 'tsitsit'],
  shema: ['shema', 'chema'],
  tefillah: ['tefillah', 'prière', 'amidah'],
  
  // Livres et commentaires
  rambam: ['rambam', 'maimonide', 'mishneh torah'],
  rashi: ['rashi', 'commentaire'],
  tosafot: ['tosafot', 'tossafot'],
  shulhanArukh: ['shulhan arukh', 'choulhan aroukh', 'code'],
  michnaBroura: ['michna broura', 'mishna berura'],
  
  // Sujets d'étude
  halakha: ['halakha', 'halakhah', 'loi', 'lois'],
  aggadah: ['aggadah', 'agada', 'légendes'],
  moussar: ['moussar', 'musar', 'éthique', 'morale'],
  kabbalah: ['kabbalah', 'kabbale', 'zohar'],
  
  // Périodes et cycles
  dafYomi: ['daf yomi', 'page quotidienne'],
  hokLeisrael: ['hok leisrael', 'loi d\'israël'],
  sederYomi: ['seder yomi', 'ordre quotidien'],
  
  // Fêtes et calendrier
  pessah: ['pessah', 'pesach', 'pâque'],
  roshHashanah: ['rosh hashana', 'nouvel an juif'],
  yomKippour: ['yom kippour', 'grand pardon'],
  soukkot: ['soukkot', 'cabanes'],
  simhatTorah: ['simhat torah', 'joie de la torah'],
  hanoukka: ['hanoukka', 'hanoucca', 'fête des lumières'],
  pourim: ['pourim', 'sorts'],
  
  // Concepts généraux
  torah: ['torah', 'pentateuque'],
  tanakh: ['tanakh', 'bible'],
  midrash: ['midrash', 'commentaires'],
  pirkeiAvot: ['pirkei avot', 'maximes des pères'],
  
  // Personnages
  rabbi: ['rabbi', 'rav', 'rabbin'],
  sage: ['sage', 'hakham', 'tanna', 'amora']
};

// Mots vides à ignorer
const STOP_WORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'et', 'ou', 'à', 'au', 'aux',
  'dans', 'sur', 'avec', 'par', 'pour', 'sans', 'sous', 'vers', 'chez', 'entre',
  'cours', 'leçon', 'étude', 'chapitre', 'page', 'daf', 'introduction', 'suite',
  'partie', 'section', 'tome', 'volume', 'livre', 'traité', 'commentaire',
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with'
]);

// Normalise le texte pour la comparaison
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
    .replace(/[^\w\s]/g, ' ') // Remplace la ponctuation par des espaces
    .replace(/\s+/g, ' ') // Normalise les espaces
    .trim();
}

// Extrait les mots-clés numériques (numéros de pages, chapitres, etc.)
function extractNumericKeywords(text) {
  const keywords = [];
  const normalizedText = normalizeText(text);
  
  // Recherche de patterns numériques spécifiques
  const patterns = [
    /daf\s+(\d+[ab]?)/gi, // daf 2a, daf 15b
    /page\s+(\d+)/gi, // page 15
    /chapitre\s+(\d+)/gi, // chapitre 3
    /(\d+)[aà]\s*-?\s*(\d+)?[ab]?/gi, // 2a-3b, 15a
  ];
  
  patterns.forEach(pattern => {
    const matches = normalizedText.matchAll(pattern);
    for (const match of matches) {
      if (match[1]) {
        keywords.push(`daf ${match[1]}`);
      }
    }
  });
  
  return keywords;
}

// Trouve les mots-clés thématiques
function findThematicKeywords(text) {
  const normalizedText = normalizeText(text);
  const foundKeywords = [];
  
  // Parcourt tous les groupes de mots-clés
  for (const [category, keywords] of Object.entries(JEWISH_KEYWORDS)) {
    for (const keyword of keywords) {
      const normalizedKeyword = normalizeText(keyword);
      
      // Recherche exacte pour les expressions
      if (keyword.includes(' ')) {
        if (normalizedText.includes(normalizedKeyword)) {
          foundKeywords.push(keyword);
        }
      } else {
        // Recherche de mots entiers pour les mots simples
        const regex = new RegExp(`\\b${normalizedKeyword}\\b`, 'i');
        if (regex.test(normalizedText)) {
          foundKeywords.push(keyword);
        }
      }
    }
  }
  
  return foundKeywords;
}

// Extrait les noms propres importants
function extractProperNouns(text) {
  const keywords = [];
  const normalizedText = normalizeText(text);
  
  // Patterns pour les noms de rabbins et sages
  const rabbiPatterns = [
    /rav\s+([a-zA-ZÀ-ÿ]+(?:\s+[a-zA-ZÀ-ÿ]+)?)/gi,
    /rabbi\s+([a-zA-ZÀ-ÿ]+(?:\s+[a-zA-ZÀ-ÿ]+)?)/gi,
    /r['\.]?\s*([a-zA-ZÀ-ÿ]+)/gi
  ];
  
  rabbiPatterns.forEach(pattern => {
    const matches = normalizedText.matchAll(pattern);
    for (const match of matches) {
      if (match[1] && match[1].length > 2) {
        keywords.push(`rav ${match[1].trim()}`);
      }
    }
  });
  
  return keywords;
}

// Fonction principale de génération de tags
export function generateAutoTags(lessonName, summary = '', description = '') {
  const allText = [lessonName, summary, description].filter(Boolean).join(' ');
  
  if (!allText.trim()) {
    return [];
  }
  
  const tags = new Set();
  
  // 1. Mots-clés thématiques (priorité haute)
  const thematicKeywords = findThematicKeywords(allText);
  thematicKeywords.forEach(keyword => tags.add(keyword));
  
  // 2. Noms propres (rabbins, sages)
  const properNouns = extractProperNouns(allText);
  properNouns.slice(0, 1).forEach(keyword => tags.add(keyword)); // Max 1 nom propre
  
  // 3. Mots significatifs du titre (si pas déjà couverts)
  const titleWords = normalizeText(lessonName)
    .split(' ')
    .filter(word => 
      word.length > 3 && 
      !STOP_WORDS.has(word) &&
      !Array.from(tags).some(tag => normalizeText(tag).includes(word))
    );
  
  // Ajouter max 1 mot significatif du titre
  if (titleWords.length > 0 && tags.size < 3) {
    tags.add(titleWords[0]);
  }
  
  // Limiter à 5 tags maximum pour éviter la surcharge
  return Array.from(tags).slice(0, 5);
}

// Fonction pour nettoyer et valider les tags
export function cleanTags(tags) {
  return tags
    .map(tag => tag.trim().toLowerCase())
    .filter(tag => tag.length > 1 && tag.length < 50)
    .filter((tag, index, arr) => arr.indexOf(tag) === index) // Supprime les doublons
    .slice(0, 10); // Max 10 tags
}