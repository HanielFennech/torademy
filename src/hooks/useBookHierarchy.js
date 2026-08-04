import { useMemo } from 'react';
import { useBooks } from './api';

export function useBookHierarchy(bookId) {
  const { books } = useBooks();
  
  return useMemo(() => {
    if (!books || !bookId) return { parentBook: null, currentBook: null, childBooks: [] };
    
    const currentBook = books.find(b => b.id === bookId);
    if (!currentBook) return { parentBook: null, currentBook: null, childBooks: [] };
    
    // If this is a child book, get its parent
    const parentBook = currentBook.parentBookId ? 
      books.find(b => b.id === currentBook.parentBookId) : null;
    
    // Get all child books if this is a parent book
    const childBooks = books.filter(b => b.parentBookId === bookId);
    
    // If this is a child book, get its siblings
    const siblingBooks = currentBook.parentBookId ?
      books.filter(b => b.parentBookId === currentBook.parentBookId) : [];
    
    return {
      parentBook,
      currentBook,
      childBooks,
      siblingBooks,
      isChildBook: !!currentBook.parentBookId,
      hasChildren: childBooks.length > 0
    };
  }, [books, bookId]);
}