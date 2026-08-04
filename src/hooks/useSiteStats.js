import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useSiteStats() {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['siteStats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_site_statistics');

      if (error) throw error;
      return data?.[0] || {
        total_books: 0,
        total_lessons: 0,
        total_completions: 0,
        total_study_groups: 0,
        total_users: 0
      };
    },
    refetchInterval: 60000,
    staleTime: 30000
  });

  return {
    stats,
    isLoading,
    error
  };
}
