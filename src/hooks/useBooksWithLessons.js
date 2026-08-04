import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useBooksWithLessons() {
  const { data: bookIds = [], isLoading, error } = useQuery({
    queryKey: ['books-with-lessons'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('books_with_lessons');

      if (error) throw error;

      return data.map(row => row.book_id);
    }
  });

  return { bookIds, isLoading, error };
}

// Hook spécifique pour les livres actifs pour les groupes d'étude
export function useBooksActiveForStudyGroups() {
  const { data: books = [], isLoading, error } = useQuery({
    queryKey: ['books-active-for-study-groups'],
    queryFn: async () => {
      // Récupérer tous les livres
      const { data: allBooks, error: booksError } = await supabase
        .from('books')
        .select('*')
        .order('name', { ascending: true });

      if (booksError) throw booksError;

      if (!allBooks) return [];

      // Fonction pour vérifier si un livre ou son parent est actif pour les groupes d'étude
      const isBookActiveForStudyGroups = (book, books) => {
        // Si le livre lui-même est actif
        if (book.active_for_study_group) return true;

        // Vérifier récursivement les parents
        let currentBook = book;
        const visited = new Set(); // Éviter les boucles infinies

        while (currentBook.parent_book_id && !visited.has(currentBook.id)) {
          visited.add(currentBook.id);
          const parent = books.find(b => b.id === currentBook.parent_book_id);
          if (!parent) break;
          
          if (parent.active_for_study_group) return true;
          currentBook = parent;
        }

        return false;
      };

      // Filtrer les livres qui sont actifs ou dont le parent est actif
      const activeBooks = allBooks.filter(book => 
        isBookActiveForStudyGroups(book, allBooks)
      );

      return activeBooks;
    }
  });

  return { books, isLoading, error };
}