// hooks/useAISearch.js
import { useState, useMemo, useEffect, useCallback } from "react";
import { useAllLessons } from "./api/useAllLessons";
import { useBooks } from "./api";
import { useVectorSearch } from "./useVectorSearch";
import { useSearchSettings } from "./useSearchSettings";
import { useUserActivity } from "./useUserActivity";

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "l", "d",
  "et", "ou", "mais", "car", "donc", "or", "ni",
  "à", "au", "aux", "en", "dans", "sur", "sous", "vers", "par", "pour", "avec", "sans",
  "ce", "ces", "cet", "cette", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
  "je", "tu", "il", "elle", "nous", "vous", "ils", "elles",
  "me", "te", "se", "lui", "leur", "y",
  "qui", "que", "quoi", "dont", "où",
  "est", "sont", "ai", "as", "a", "ont", "été", "avoir", "être",
  "si", "ne", "pas", "plus", "très", "tout", "tous", "toute", "toutes",
  "al", "el", "ha", "ve", "be", "le", "me", "mi", "ba", "la",
]);

const SYNONYMS = {
  torah: ["enseignement", "loi", "instruction", "pentateuque", "chumash", "humash"],
  mitsva: ["commandement", "obligation", "mitzva", "précepte", "mitsvah"],
  mitsvot: ["commandements", "obligations", "mitzvot", "préceptes", "mitsvoth"],
  halakha: ["loi", "règle", "droit juif", "halakhah", "halacha", "halaha"],
  agadah: ["histoire", "conte", "narration", "midrash", "aggada", "agada"],
  guemara: ["talmud", "enseignement", "discours", "gemara", "guemarah"],
  michna: ["mishna", "enseignement", "loi orale", "michnah", "mishnah"],
  talmud: ["guemara", "loi orale", "enseignement", "gemara"],
  midrash: ["explication", "interprétation", "drasha", "midrach"],
  paracha: ["sidra", "section", "lecture", "parasha", "parashat", "parcha"],
  rav: ["rabbin", "maître", "enseignant", "rabbi", "rebbe"],
  rabbin: ["rav", "enseignant", "sage", "rabbi", "rebbe"],
  etude: ["apprentissage", "limoud", "enseignement", "apprendre", "limud"],
  enseigner: ["transmettre", "instruire", "apprendre", "former"],
  sagesse: ["hokhma", "intelligence", "compréhension", "hokhmah", "hochma"],
  priere: ["tefila", "supplication", "invocation", "tefilah", "tfila"],
  foi: ["emunah", "croyance", "confiance", "emuna"],
  apprendre: ["étudier", "étude", "enseignement", "limoud", "limud"],
  enseignant: ["professeur", "maître", "rav", "instructeur", "rabbi"],
  lecture: ["lire", "étude", "livre", "texte", "lekture"],
  texte: ["livre", "document", "écrit", "sefer"],
  école: ["classe", "établissement", "cours", "yeshiva", "yechiva"],
  savoir: ["connaissance", "compréhension", "science", "daat"],
  question: ["interrogation", "problème", "doute", "sheela", "chaala"],
  réponse: ["solution", "réponse correcte", "teshuva", "techuva"],
  réfléchir: ["penser", "méditer", "raisonner", "hitbonenut"],
  expliquer: ["clarifier", "instruire", "enseigner", "décrire", "lefarech"],
  comprendre: ["assimiler", "appréhender", "saisir", "lehavin"],
  chema: ["shema", "shma", "chemah", "schema", "écoute"],
  kriath: ["lecture", "lire", "kriat", "kryat", "keria"],
  hamita: ["lit", "coucher", "soir", "hamitah", "mita"],
  manger: ["alimentation", "nourriture", "repas", "cacher", "kasher", "kashrout"],
  boire: ["boisson", "alcool", "eau", "vin", "yayin"],
  maquillage: ["cosmétique", "fard", "soins visage", "beauté"],
  vêtement: ["habits", "tenue", "habillement", "mode", "beged"],
  santé: ["maladie", "médecin", "consultation", "soins", "urgence", "rofe", "refua"],
  medicament: ["médicaments", "pilule", "traitement", "pharmacie", "refua"],
  famille: ["parents", "enfant", "mari", "femme", "frère", "sœur", "michpaha"],
  relation: ["couple", "mariage", "amis", "conflit", "shalom bayit"],
  travail: ["emploi", "job", "profession", "carrière", "avoda", "melaha"],
  argent: ["finance", "budget", "richesse", "dépenses", "donation", "kesef", "tsedaka"],
  loisir: ["sport", "activité", "divertissement", "jeu"],
  voyage: ["déplacement", "pèlerinage", "transport", "voyager", "masa"],
  shabbat: ["chabbat", "sabbat", "repos", "chabbath"],
  yom: ["jour", "journée", "yom tov", "fête"],
  kippur: ["kipur", "expiation", "pardon", "yom kipur"],
  pessah: ["pesah", "paque", "pessa'h", "pessach"],
  rosh: ["tête", "début", "commencement", "roch"],
  hashanah: ["hachana", "année", "an"],
  sukkot: ["sukot", "souccot", "cabanes"],
  pourim: ["purim", "sorts", "esther"],
  hanuka: ["hanouka", "hanoucca", "lumières"],
  berechit: ["genèse", "commencement", "création", "bereishit"],
  shemot: ["exode", "noms", "chemot"],
  vayikra: ["lévitique", "vayiqra", "et il appela"],
  bamidbar: ["nombres", "désert", "bemidbar"],
  devarim: ["deutéronome", "paroles", "dvarim"],
  cours: ["leçon", "shiur", "enseignement", "classe", "lesson"],
  livre: ["sefer", "ouvrage", "texte", "book"],
  chapitre: ["perek", "partie", "section", "chapter"],
  zevahim: ["zevachim", "zebachim", "zebahim", "sacrifices"],
  zevachim: ["zevahim", "zebachim", "zebahim", "sacrifices"],
  menahot: ["menahot", "mincha", "minchot", "offrandes", "menakhot"],
  hullin: ["houlin", "hulin", "profane"],
  bekhorot: ["bechorot", "bekhorot", "premiers-nés"],
  arakhin: ["erakhin", "arakin", "évaluations"],
  temurah: ["temura", "échange"],
  keritot: ["keritut", "kritot", "retranchements"],
  meilah: ["meila", "sacrilège"],
  tamid: ["tamyd", "perpétuel"],
  midot: ["middot", "mesures"],
  kinnim: ["kinim", "nids"],
  baba: ["bava", "porte"],
  kama: ["qama", "kamma"],
  metsia: ["metsiah", "metzia", "metsya", "metsia"],
  batra: ["bathra", "batha", "batra"],
  sanhedrin: ["sanhédrin", "sanedrin", "sanhédrine"],
  makkot: ["makot", "maccot", "makoth"],
  shevuot: ["chevuot", "shvuot", "serments", "shvouot"],
  avodah: ["avoda", "travail", "service", "avoda"],
  zarah: ["zara", "étrangère", "zara"],
  horayot: ["horaiot", "horiot", "décisions"],
  berahot: ["berakhot", "bénédictions", "brachot", "brakhot"],
  shabbat: ["chabbat", "sabbat", "shabbath"],
  eruvin: ["erouvin", "eruvin", "mélanges"],
  pesahim: ["pessahim", "pesachim", "pâques"],
  yoma: ["yoma", "jour"],
  sukkah: ["souka", "sukka", "cabane"],
  beitsah: ["betsa", "beitza", "oeuf"],
  rosh: ["roch", "tête"],
  taanit: ["taanith", "jeûne"],
  megillah: ["megila", "rouleau"],
  moed: ["moed", "fête"],
  katan: ["qatan", "petit"],
  hagigah: ["haguiga", "fête"],
  yevamot: ["yebamot", "belles-soeurs"],
  ketubot: ["ketouboth", "contrats"],
  nedarim: ["nedarim", "voeux"],
  nazir: ["nazir", "naziréen"],
  sotah: ["sota", "femme soupçonnée"],
  gittin: ["guitin", "divorces"],
  kiddushin: ["kidouchin", "fiançailles"],
  niddah: ["nida", "impureté"],
};

const STOP_WORDS = new Set([
  "le","la","les","un","une","des","du","de","et","ou","mais","donc","ni","car",
  "a","à","au","aux","en","par","pour","sur","avec","sans","dans","ce","cet","cette","ces",
  "est","sont","avoir","être","faire","aller","dire","voir","peut","tout","tous"
]);

const ROMAN_TO_ARABIC = {
  "i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5, "vi": 6, "vii": 7, "viii": 8, "ix": 9, "x": 10,
  "xi": 11, "xii": 12, "xiii": 13, "xiv": 14, "xv": 15, "xvi": 16, "xvii": 17, "xviii": 18,
  "xix": 19, "xx": 20, "xxi": 21, "xxii": 22, "xxiii": 23, "xxiv": 24, "xxv": 25,
  "xxvi": 26, "xxvii": 27, "xxviii": 28, "xxix": 29, "xxx": 30
};

const romanToArabic = (roman) => {
  const lower = roman.toLowerCase();
  return ROMAN_TO_ARABIC[lower] || null;
};

// ==== Normalisation des translittérations hébraïques ====
const normalizeHebrewTransliteration = (text) => {
  if (!text) return "";

  let normalized = text.toLowerCase();

  // sh = ch (shin vs. chet)
  normalized = normalized.replace(/sh/g, "ch");

  // th en fin de mot = t ou te
  normalized = normalized.replace(/th\b/g, "t");
  normalized = normalized.replace(/the\b/g, "te");

  // kh = h (khet)
  normalized = normalized.replace(/kh/g, "h");

  // Variantes communes
  normalized = normalized.replace(/tz/g, "ts");
  normalized = normalized.replace(/ou/g, "u");

  return normalized;
};

// ==== Fonctions utilitaires ====
const calculateKeywordBoost = (query, lesson, book) => {
  const queryNorm = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const queryWords = queryNorm.split(/\s+/).filter(w => w.length > 0);
  const queryNumbers = queryWords.filter(w => /^\d+$/.test(w));
  const queryTextWords = queryWords.filter(w =>
    !/^\d+$/.test(w) &&
    w.length > 2 &&
    !STOPWORDS.has(w)
  );

  const lessonName = (lesson.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const lessonDesc = (lesson.description || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const lessonTags = (lesson.tags || []).map(t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  const bookName = (book?.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  let score = 0;
  let matchedWords = 0;

  if (queryNumbers.length > 0) {
    const lessonNumbers = lessonName.match(/\d+/g) || [];
    for (const qNum of queryNumbers) {
      if (lessonNumbers.includes(qNum)) {
        score += 0.5;
        matchedWords++;
      }
    }
  }

  for (const word of queryTextWords) {
    let wordMatched = false;

    if (lessonName.includes(word)) {
      const position = lessonName.indexOf(word);
      if (position === 0) {
        score += 0.3;
      } else if (position < 10) {
        score += 0.2;
      } else {
        score += 0.15;
      }
      wordMatched = true;
    }

    if (lessonTags.some(tag => tag.includes(word))) {
      score += 0.1;
      wordMatched = true;
    }

    if (bookName.includes(word)) {
      score += 0.08;
      wordMatched = true;
    }

    if (lessonDesc.includes(word)) {
      score += 0.05;
      wordMatched = true;
    }

    if (wordMatched) {
      matchedWords++;
    }
  }

  const totalWords = queryNumbers.length + queryTextWords.length;
  if (totalWords > 0 && matchedWords > 1) {
    const matchRatio = matchedWords / totalWords;
    score += matchRatio * 0.2;
  }

  return Math.min(1.0, score);
};

const normalizeText = (str) => {
  if (!str) return "";
  const base = str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return normalizeHebrewTransliteration(base);
};

const tokenize = (text) => {
  return normalizeText(text)
    .replace(/_/g, " ")
    .split(/\s+/)
    .map(w => {
      if (w.endsWith("s") && w.length > 3) return w.slice(0, -1);
      if (w.endsWith("es") && w.length > 3) return w.slice(0, -2);
      return w;
    })
    .filter(w => w.length > 2 && !STOPWORDS.has(w));
};

const expandWithSynonyms = (tokens) => {
  const expanded = new Set(tokens);
  tokens.forEach(t => {
    const syns = SYNONYMS[t];
    if (syns) syns.forEach(syn => expanded.add(normalizeText(syn)));
  });
  return expanded;
};

// ==== Tolérance aux fautes légères ====
const levenshtein = (a, b) => {
  const m = a.length, n = b.length;
  const dp = Array.from({length: m+1}, () => Array(n+1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i-1] === b[j-1]) dp[i][j] = dp[i-1][j-1];
      else dp[i][j] = 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    }
  }
  return dp[m][n];
};

const isSimilar = (word1, word2) => {
  const maxDist = word2.length <= 4 ? 1 : 2;
  return levenshtein(word1, word2) <= maxDist;
};

// ===== Hook principal =====
export function useAISearch() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);
  const [searchMode, setSearchMode] = useState('auto');
  const [lessonsEnabled, setLessonsEnabled] = useState(false);

  const { lessons = [] } = useAllLessons({ enabled: lessonsEnabled });
  const { books = [] } = useBooks();
  const { searchLessons: vectorSearch } = useVectorSearch();
  const { settings } = useSearchSettings();
  const { logSearch } = useUserActivity();

  // ==== Préparer cache des leçons ====
  const lessonCache = useMemo(() => {
    return lessons.map(lesson => {
      const book = books.find(b => b.id === lesson.book_id);
      const ancestors = [];
      let currentBook = book;
      const visited = new Set();

      while (currentBook?.parent_book_id && !visited.has(currentBook.id)) {
        visited.add(currentBook.id);
        const parentBook = books.find(b => b.id === currentBook.parent_book_id);
        if (parentBook) ancestors.push(parentBook);
        currentBook = parentBook;
      }

      const normalizedTags = (lesson.tags || []).map(tag => tag.replace(/_/g, " "));
      const searchableText = normalizeText([
        lesson.name,
        lesson.description,
        lesson.summary,
        lesson.text,
        ...normalizedTags,
        book?.name,
        ...ancestors.map(a => a.name)
      ].filter(Boolean).join(" "));

      const baseTokens = tokenize(searchableText); // underscores déjà remplacés
      const tokensWithSyn = expandWithSynonyms(baseTokens);

      return {
        lesson,
        book,
        ancestors,
        searchableTokens: tokensWithSyn,
        searchableText,
        bookName: normalizeText(book?.name || ""),
        lessonName: normalizeText(lesson.name)
      };
    });
  }, [lessons, books]);

  const classicSearch = useCallback(async (query) => {
    if (!query.trim()) {
      return [];
    }

    try {
      const normalizedQuery = normalizeText(query).replace(/_/g, " ");
      const queryTokensBase = tokenize(normalizedQuery);
      const queryTokens = expandWithSynonyms(queryTokensBase);

      const queryWords = normalizedQuery.split(/\s+/).filter(w => w.length > 2 && !STOPWORDS.has(w));
      const queryNumber = normalizedQuery.match(/\d+/)?.[0];
      const queryRoman = queryWords.find(w => romanToArabic(w));
      const effectiveNumber = queryNumber || (queryRoman ? String(romanToArabic(queryRoman)) : null);

      const queryBookName = effectiveNumber
        ? normalizedQuery.replace(queryNumber || queryRoman, "").trim()
        : null;

      const scored = lessonCache.map(cached => {
        let score = 0;

        const lessonNumber = cached.lessonName.match(/\d+/)?.[0];

        // Exact match on lesson name - highest priority
        if (cached.lessonName === normalizedQuery || cached.searchableText === normalizedQuery) {
          score += 10000;
        }

        // Near-exact match on lesson name (starts with or very similar)
        if (cached.lessonName.startsWith(normalizedQuery) || normalizedQuery.startsWith(cached.lessonName)) {
          const lengthRatio = Math.min(normalizedQuery.length, cached.lessonName.length) /
                             Math.max(normalizedQuery.length, cached.lessonName.length);
          if (lengthRatio > 0.8) {
            score += 8000;
          } else if (lengthRatio > 0.6) {
            score += 5000;
          }
        }

        if (queryBookName && effectiveNumber && lessonNumber === effectiveNumber) {
          const bookNameMatch =
            cached.bookName === queryBookName ||
            cached.bookName.includes(queryBookName) ||
            queryBookName.includes(cached.bookName);

          if (bookNameMatch) {
            score += 2000;
          } else {
            const bookWords = cached.bookName.split(/\s+/);
            const queryBookWords = queryBookName.split(/\s+/);

            let matchCount = 0;
            queryBookWords.forEach(qw => {
              if (bookWords.some(bw => bw === qw || isSimilar(bw, qw))) {
                matchCount++;
              }
            });

            if (matchCount > 0) {
              const matchRatio = matchCount / Math.max(bookWords.length, queryBookWords.length);
              if (matchRatio >= 0.5) {
                score += 1500 * matchRatio;
              } else {
                score += 300 * matchRatio;
              }
            }
          }
        } else if (lessonNumber && effectiveNumber && lessonNumber === effectiveNumber) {
          score += 100;

          const bookWords = cached.bookName.split(/\s+/);
          const matchedBookWords = bookWords.filter(bw =>
            queryWords.some(qw => qw === bw || isSimilar(qw, bw))
          );
          if (matchedBookWords.length > 0) {
            score += matchedBookWords.length * 80;
          }
        }

        if (cached.bookName && normalizedQuery.startsWith(cached.bookName)) {
          score += 150;
        }

        const bookNameParts = cached.bookName.split(/\s+/);
        const matchedParts = bookNameParts.filter(part =>
          queryWords.some(qw => qw === part || (qw.length > 3 && part.includes(qw)))
        );
        if (matchedParts.length > 0) {
          score += matchedParts.length * 30;
        }

        // Lesson name contains the full query - very high priority
        if (cached.lessonName.includes(normalizedQuery)) {
          const containsRatio = normalizedQuery.length / cached.lessonName.length;
          if (containsRatio > 0.7) {
            score += 6000;
          } else if (containsRatio > 0.5) {
            score += 3000;
          } else {
            score += 1000;
          }
        }

        let matchedTokens = 0;
        let exactMatches = 0;
        let matchedInLessonName = 0;

        queryTokens.forEach(word => {
          let bestMatch = false;
          let isExact = false;

          for (let token of cached.searchableTokens) {
            if (token === word) {
              bestMatch = true;
              isExact = true;
              break;
            } else if (token.includes(word) || word.includes(token)) {
              bestMatch = true;
            } else if (isSimilar(token, word)) {
              bestMatch = true;
            }
          }

          if (bestMatch) {
            matchedTokens++;
            if (isExact) {
              exactMatches++;
              if (cached.lessonName.includes(word)) {
                matchedInLessonName++;
              }
            }
          }
        });

        score += exactMatches * 50;
        score += matchedTokens * 20;
        score += matchedInLessonName * 100;

        const matchRatio = queryTokensBase.length > 0
          ? matchedTokens / queryTokensBase.length
          : 0;

        if (matchRatio >= 0.8) score += 100;
        if (matchRatio === 1) score += 300;

        if (exactMatches >= 2) {
          score += exactMatches * 80;
        }
        if (exactMatches >= 3) {
          score += 200;
        }

        const lessonTags = cached.lesson.tags || [];
        const tagMatches = lessonTags.filter(tag => {
          const normalizedTag = normalizeText(tag.replace(/_/g, " "));
          return queryTokens.has(normalizedTag) ||
                 queryWords.some(qw => normalizedTag.includes(qw));
        });

        if (tagMatches.length > 0) {
          score += tagMatches.length * 20;
        }

        if (cached.lesson.author_name) {
          const authorName = normalizeText(cached.lesson.author_name);
          if (authorName.includes(normalizedQuery) || normalizedQuery.includes(authorName)) {
            score += 60;
          }
        }

        return { ...cached, score };
      });

      const filtered = scored
        .filter(item => item.score > 0)
        .sort((a, b) => {
          if (Math.abs(a.score - b.score) < 50) {
            return (b.lesson.listen_count || 0) - (a.lesson.listen_count || 0);
          }
          return b.score - a.score;
        })
        .slice(0, 50);

      return filtered;
    } catch (e) {
      console.error('Classic search error:', e);
      return [];
    }
  }, [lessonCache]);

  const searchLessons = useCallback(async (query) => {
    if (!query.trim()) {
      setResults([]);
      return [];
    }

    setLessonsEnabled(true);
    setIsSearching(true);
    setError(null);

    try {
      logSearch(query, { mode: searchMode });

      let searchResults = [];
      let usedMode = 'classic';

      if (settings.use_vector_search && searchMode !== 'classic') {
        try {
          const vectorResults = await vectorSearch(query, {
            matchCount: 50,
            similarityThreshold: settings.vector_similarity_threshold,
          });

          if (vectorResults && vectorResults.length > 0) {
            searchResults = vectorResults.map((result) => {
              const book = books.find(b => b.id === result.book_id);
              let vectorScore = result.similarity || 0;

              const keywordScore = calculateKeywordBoost(query, result, book);

              let finalScore;
              if (keywordScore > 0.5) {
                finalScore = vectorScore * 0.3 + keywordScore * 0.7;
              } else {
                finalScore = vectorScore * 0.6 + keywordScore * 0.4;
              }

              return {
                lesson: result,
                book,
                score: finalScore,
              };
            });

            searchResults.sort((a, b) => b.score - a.score);
            usedMode = 'vector';
          } else if (settings.use_fallback_search) {
            const classicResults = await classicSearch(query);
            searchResults = classicResults;
            usedMode = 'classic_fallback';
          }
        } catch (vectorError) {
          console.error('Vector search failed:', vectorError);

          if (settings.use_fallback_search) {
            const classicResults = await classicSearch(query);
            searchResults = classicResults;
            usedMode = 'classic_fallback';
          } else {
            throw vectorError;
          }
        }
      } else {
        const classicResults = await classicSearch(query);
        searchResults = classicResults;
        usedMode = 'classic';
      }

      setResults(searchResults);
      setSearchHistory(prev => [
        {
          query: query.trim(),
          timestamp: Date.now(),
          resultCount: searchResults.length,
          mode: usedMode,
        },
        ...prev.slice(0, 9)
      ]);

      return searchResults;
    } catch (e) {
      setError(e.message || "Erreur pendant la recherche");
      setResults([]);
      return [];
    } finally {
      setIsSearching(false);
    }
  }, [settings, searchMode, vectorSearch, classicSearch, logSearch]);

  const getSuggestions = (partial) => {
    if (!partial || partial.length < 2) return [];
    const normalizedPartial = normalizeText(partial).replace(/_/g, " ");

    const historySuggestions = searchHistory
      .filter(h => normalizeText(h.query).includes(normalizedPartial))
      .map(h => h.query)
      .slice(0, 3);

    const lessonSuggestions = lessons
      .flatMap(l => {
        const normalizedTags = (l.tags || []).map(tag => tag.replace(/_/g, " "));
        const candidates = [l.name, ...normalizedTags].filter(Boolean);
        return candidates.filter(c => normalizeText(c).includes(normalizedPartial));
      })
      .slice(0, 5);

    return [...new Set([...historySuggestions, ...lessonSuggestions])];
  };

  return {
    searchLessons,
    getSuggestions,
    isSearching,
    results,
    error,
    searchHistory,
    clearHistory: () => setSearchHistory([]),
    searchMode,
    setSearchMode,
    isVectorSearchEnabled: settings.use_vector_search,
  };
}
