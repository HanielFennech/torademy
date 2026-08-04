import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useBooks() {
  const queryClient = useQueryClient();

  const { data: booksData, isLoading, error } = useQuery({
    queryKey: ['books'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('id, name, description, image_url, author, parent_book_id, created_at, is_hidden, active_for_study_group, name_he, description_he, slug')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    }
  });
  const books = booksData ?? [];

  const createBook = async (bookData) => {
    const { data, error } = await supabase
      .from('books')
      .insert([bookData])
      .select()
      .single();

    if (error) throw error;
    queryClient.invalidateQueries(['books']);
    return data;
  };

  const updateBook = async ({ id, data }) => {
    const { error } = await supabase
      .from('books')
      .update(data)
      .eq('id', id);

    if (error) throw error;
    queryClient.invalidateQueries(['books']);
  };

  const deleteBook = async (id) => {
    const { error } = await supabase
      .from('books')
      .delete()
      .eq('id', id);

    if (error) throw error;
    queryClient.invalidateQueries(['books']);
  };

  return {
    books,
    isLoading,
    error,
    createBook,
    updateBook,
    deleteBook
  };
}