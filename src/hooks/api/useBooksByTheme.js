import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useBooksByTheme(themeId) {
  const { data: booksData, isLoading } = useQuery({
    queryKey: ['booksByTheme', themeId],
    enabled: !!themeId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('book_themes')
        .select('book:books(*)')
        .eq('theme_id', themeId)
        // Exemple : trier par le nom du livre


      if (error) throw error;
      return data.map(bt => bt.book);
    }
  });
  const books = booksData ?? [];

  return { books, isLoading };
}
