import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../../lib/supabase/client';

const DEFAULT_STATS = { listens: 0, pdf_downloads: 0 };

export function useAudioStats(lessonId) {
  const queryClient = useQueryClient();

  const { data: stats = DEFAULT_STATS } = useQuery({
    queryKey: ['audioStats', lessonId],
    queryFn: async () => {
      if (!lessonId) return DEFAULT_STATS;
      const result = await handleSupabaseError(
        supabase
          .from('lesson_stats')
          .select('listens, pdf_downloads')
          .eq('lesson_id', lessonId)
          .maybeSingle()
      );
      return result || DEFAULT_STATS;
    },
    enabled: !!lessonId,
    staleTime: 60 * 1000,
  });

  const incrementMutation = useMutation({
    mutationFn: ({ lessonId, type }) =>
      handleSupabaseError(
        supabase.rpc('increment_lesson_stat', {
          lesson_uuid: lessonId,
          stat_name: type,
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audioStats', lessonId] });
    },
  });

  return {
    stats,
    incrementCounter: (type) => incrementMutation.mutateAsync({ lessonId, type }),
  };
}
