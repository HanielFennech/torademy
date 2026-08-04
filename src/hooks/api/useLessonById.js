import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useLessonById(id) {
  const isValidId = typeof id === 'string' && id.length > 0;

  return useQuery({
    queryKey: ['lesson', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: isValidId,
  });
}
