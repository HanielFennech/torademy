// hooks/api/useLessonsFiltered.js
import { useQuery } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../../lib/supabase/client';

export function useLessonsFiltered({ last, filterType = 'week', customStartDate, customEndDate } = {}) {
  const { data: lessonsData, isLoading, error } = useQuery({
    queryKey: ['lessonsFiltered', last, filterType, customStartDate, customEndDate],
    queryFn: async () => {
      if (last) {
        const data = await handleSupabaseError(
          supabase
            .from('lessons')
            .select('id, name, description, summary, book_id, chapter_id, audio_url, pdf_urls, image_url, author, author_id, "order", created_at, is_hidden, slug, name_he, description_he, summary_he, text, tags')
            .order('created_at', { ascending: false })
            .limit(last)
        );
        return data || [];
      }

      let startDate, endDate;
      const now = new Date();

      switch (filterType) {
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          endDate = now;
          break;
        case 'month':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          endDate = now;
          break;
        case 'custom':
          if (!customStartDate || !customEndDate) return [];
          startDate = new Date(customStartDate);
          endDate = new Date(customEndDate);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          endDate = now;
      }

      const startISO = startDate.toISOString();
      const endISO = endDate.toISOString();

      const data = await handleSupabaseError(
        supabase
          .from('lessons')
          .select('id, name, description, summary, book_id, chapter_id, audio_url, pdf_urls, image_url, author, author_id, "order", created_at, is_hidden, slug, name_he, description_he, summary_he, text, tags')
          .gte('created_at', startISO)
          .lte('created_at', endISO)
          .order('created_at', { ascending: false })
      );

      return data || [];
    },

    // ✅ Toujours un boolean strict
    enabled: !!(
      last ||
      filterType === 'week' ||
      filterType === 'month' ||
      (filterType === 'custom' && !!customStartDate && !!customEndDate)
    ),
  });
  const lessons = lessonsData ?? [];

  return { lessons, isLoading, error };
}
