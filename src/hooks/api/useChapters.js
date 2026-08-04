import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useChapters(bookId) {
  const queryClient = useQueryClient();

  const { data: chaptersData, isLoading, error } = useQuery({
    queryKey: ['chapters', bookId],
    queryFn: async () => {
      let query = supabase
        .from('chapters')
        .select('*')
        .order('order', { ascending: true });

      if (bookId) {
        query = query.eq('book_id', bookId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    enabled: !!bookId
  });
  const chapters = chaptersData ?? [];

  const createChapter = async (chapterData) => {
    const { data, error } = await supabase
      .from('chapters')
      .insert([chapterData])
      .select()
      .single();

    if (error) throw error;
    queryClient.invalidateQueries(['chapters']);
    return data;
  };

  const updateChapter = async ({ id, data }) => {
    const { error } = await supabase
      .from('chapters')
      .update(data)
      .eq('id', id);

    if (error) throw error;
    queryClient.invalidateQueries(['chapters']);
  };

  const deleteChapter = async (id) => {
    const { error } = await supabase
      .from('chapters')
      .delete()
      .eq('id', id);

    if (error) throw error;
    queryClient.invalidateQueries(['chapters']);
  };

  return {
    chapters,
    isLoading,
    error,
    createChapter,
    updateChapter,
    deleteChapter
  };
}