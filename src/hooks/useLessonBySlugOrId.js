import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useLessonBySlugOrId(slugOrId) {
  const queryClient = useQueryClient();

  const { data: lesson = null, isLoading } = useQuery({
    queryKey: ['lesson-by-slug', slugOrId],
    queryFn: async () => {
      if (!slugOrId) return null;

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);

      // 🛑 FIX: On retire "order_index" et "lesson_tags(tag_name)" qui n'existent pas
      // On ajoute "tags" car c'est le vrai nom de ta colonne
      let query = supabase
        .from('lessons')
        .select(`
          id, name, description, summary, book_id, chapter_id, audio_url, pdf_urls, image_url,
          author, author_id, "order", created_at, is_hidden, slug,
          name_he, description_he, summary_he, text, tags
        `)
        .or('is_hidden.eq.false,is_hidden.is.null');

      if (isUuid) {
        query = query.eq('id', slugOrId);
      } else {
        query = query.eq('slug', slugOrId);
      }

      const { data, error } = await query.maybeSingle();
      
      if (error) {
        console.error("Erreur Supabase:", error); // Utile pour voir ce qui bloque !
        throw error;
      }
      
      if (!data) return null;

      return {
        ...data,
        title: data.name, // Toujours le petit alias pour ton LessonPage
        // On récupère directement le tableau de tags de ta table
        tags: data.tags || []
      };
    },
    enabled: !!slugOrId,
    staleTime: 5 * 60 * 1000,
    keepPreviousData: false,
    refetchOnMount: true
  });

  return { lesson, isLoading };
}