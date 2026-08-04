import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../../lib/supabase/client';

export function useLessonTags(fetchAll = false) {
  const queryClient = useQueryClient();

  // Get tags - either all or just recent 50
  const { data: tagsData, isLoading } = useQuery({
    queryKey: ['lessonTags', fetchAll],
    queryFn: async () => {
      const rpcFunction = fetchAll ? 'get_all_tags' : 'get_recent_tags';
      const { data, error } = await supabase.rpc(rpcFunction);
      if (error) throw error;

      // get_all_tags returns { tag_name }, get_recent_tags returns { tag_name, last_lesson_date }
      return data.map(item => item.tag_name);
    },
    staleTime: 1000 * 60 * 10, // Les tags sont considérés "frais" pendant 10 minutes
    cacheTime: 1000 * 60 * 30, // Garde en mémoire pendant 30 minutes
  });
  const tags = tagsData ?? [];

  // Get lessons by tag using new RPC with book hierarchy
  const getLessonsByTag = async (tagName) => {
    const { data, error } = await supabase.rpc('get_lessons_by_tag', { tag: tagName });
    if (error) throw error;
    return data;
  };

  // Add tag to lesson
  const addTagToLesson = useMutation({
    mutationFn: async ({ lessonId, tagName }) => {
      await handleSupabaseError(
        supabase
          .from('lesson_tags')
          .insert([{ lesson_id: lessonId, tag_name: tagName.trim() }])
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['lessonTags']);
    }
  });

  // Remove tag from lesson
  const removeTagFromLesson = useMutation({
    mutationFn: async ({ lessonId, tagName }) => {
      await handleSupabaseError(
        supabase
          .from('lesson_tags')
          .delete()
          .eq('lesson_id', lessonId)
          .eq('tag_name', tagName)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['lessonTags']);
    }
  });

  return {
    tags,
    isLoading,
    getLessonsByTag,
    addTagToLesson: addTagToLesson.mutateAsync,
    removeTagFromLesson: removeTagFromLesson.mutateAsync,
    isAddingTag: addTagToLesson.isLoading,
    isRemovingTag: removeTagFromLesson.isLoading
  };
}
