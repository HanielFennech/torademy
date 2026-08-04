import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useLessonPageData(lessonId) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ['lesson-page', lessonId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_lesson_page_data', {
        p_lesson_id: lessonId
      });

      if (error) throw error;
      return data[0];
    },
    enabled: !!lessonId,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });
}

export function prefetchLessonPage(lessonId, queryClient) {
  return queryClient.prefetchQuery({
    queryKey: ['lesson-page', lessonId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_lesson_page_data', {
        p_lesson_id: lessonId
      });

      if (error) throw error;
      return data[0];
    },
    staleTime: 5 * 60 * 1000,
  });
}
