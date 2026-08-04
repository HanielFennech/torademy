import { useMemo } from 'react';

// Normalisation des translittérations hébraïques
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

const normalizeText = (str) => {
  if (!str) return "";
  const base = str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return normalizeHebrewTransliteration(base);
};

export function useBookSearch(books, bookThemes, selectedTheme, searchQuery) {
  return useMemo(() => {
    if (!books || !bookThemes) return [];

    const themeBookIds = selectedTheme
      ? bookThemes
          .filter(bt => bt.theme_id === selectedTheme.id)
          .map(bt => bt.book_id)
      : [];

    const bookMap = Object.fromEntries(books.map(book => [book.id, book]));

    const isBookInTheme = (book) => {
      if (!selectedTheme) return true;
      if (!book) return false;

      if (themeBookIds.includes(book.id)) return true;

      let parent = bookMap[book.parent_book_id];
      while (parent) {
        if (themeBookIds.includes(parent.id)) return true;
        parent = bookMap[parent.parent_book_id];
      }

      return false;
    };

    return books.filter(book => {
      if (!book) return false;

      const matchesTheme = isBookInTheme(book);
      const matchesQuery = searchQuery
        ? normalizeText(book.name).includes(normalizeText(searchQuery))
        : true;

      return matchesTheme && matchesQuery;
    });
  }, [books, bookThemes, selectedTheme, searchQuery]);
}
