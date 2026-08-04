import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useBookThemes() {
  const { data: bookThemesData, isLoading: loading } = useQuery({
    queryKey: ['bookThemes'],
    queryFn: async () => {
      const { data, error } = await supabase.from('book_themes').select('*');
      if (error) throw error;
      return data || [];
    }
  });
  const bookThemes = bookThemesData ?? [];

  return { bookThemes, loading };
}