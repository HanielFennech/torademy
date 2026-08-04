// hooks/api/useAllLessons.js
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

const BATCH_SIZE = 1000;

export function useAllLessons({ enabled = true } = {}) {
  const { data: lessonsData, isLoading, error } = useQuery({
    queryKey: ['allLessons'],
    staleTime: 10 * 60 * 1000,
    enabled,
    queryFn: async () => {
      let allLessons = [];
      let offset = 0;
      let fetchedCount = 0;

      do {
        const { data, error } = await supabase
          .from('lessons')
          .select(`
            id, name, description, book_id, chapter_id, audio_url, image_url, author, author_id, "order", created_at, is_hidden, slug, name_he, description_he,
            lesson_tags(tag_name)
          `)
          .order('created_at', { ascending: false })
          .range(offset, offset + BATCH_SIZE - 1);

        if (error) throw error;

        // ⚡️ On normalise : on transforme lesson_tags en simple array de strings
        const normalized = data.map(lesson => ({
          ...lesson,
          tags: lesson.lesson_tags?.map(t => t.tag_name) || []
        }));

        allLessons = allLessons.concat(normalized);
        fetchedCount = data.length;
        offset += BATCH_SIZE;
      } while (fetchedCount === BATCH_SIZE);

      return allLessons;
    },
  });
  const lessons = lessonsData ?? [];

  return { lessons, isLoading, error };
}
