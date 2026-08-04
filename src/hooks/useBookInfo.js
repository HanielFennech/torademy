import { useMemo } from 'react';
import { useBooks, useThemes } from './api';

export function useBookInfo(bookId) {
  const { books } = useBooks();
  const { themes } = useThemes();

  return useMemo(() => {
    if (!books || !themes || !bookId) {
      return { book: null, theme: null };
    }

    const book = books.find(b => b.id === bookId);
    if (!book) {
      return { book: null, theme: null };
    }

    // Get first theme of the book or its parent
    let themeId = null;
    let currentBook = book;

    while (currentBook && !themeId) {
      if (currentBook.themes?.length > 0) {
        themeId = currentBook.themes[0];
      } else if (currentBook.parentBookId) {
        currentBook = books.find(b => b.id === currentBook.parentBookId);
      } else {
        break;
      }
    }

    const theme = themes.find(t => t.id === themeId);

    return { book, theme };
  }, [books, themes, bookId]);
}