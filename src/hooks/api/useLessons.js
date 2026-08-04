import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../../lib/supabase/client';

export function useLessons(bookId) {
  const queryClient = useQueryClient();

  const { data: lessonsData, isLoading, error } = useQuery({
    queryKey: ['lessons', bookId],
    queryFn: async () => {
      if (!bookId) return [];

      // D'abord, récupérer tous les livres pour construire la hiérarchie
      const allBooks = await handleSupabaseError(
        supabase
          .from('books')
          .select('id, parent_book_id')
      );

      // Fonction récursive pour trouver tous les sous-livres
      const findAllSubBooks = (parentId, books) => {
        const subBooks = books.filter(book => book.parent_book_id === parentId);
        let allSubBooks = [...subBooks];
        
        subBooks.forEach(subBook => {
          allSubBooks = [...allSubBooks, ...findAllSubBooks(subBook.id, books)];
        });
        
        return allSubBooks;
      };

      // Trouver tous les sous-livres du livre principal
      const subBooks = findAllSubBooks(bookId, allBooks || []);
      const allBookIds = [bookId, ...subBooks.map(book => book.id)];

      // Récupérer toutes les leçons pour le livre principal et ses sous-livres
      const data = await handleSupabaseError(
        supabase
          .from('lessons')
          .select('id, name, description, summary, book_id, chapter_id, audio_url, pdf_urls, image_url, author, author_id, "order", created_at, is_hidden, slug, name_he, description_he, summary_he, text, tags')
          .in('book_id', allBookIds)
          .order('order', { ascending: true })
      );

      return data || [];
    },
    enabled: !!bookId,
    staleTime: 10 * 60 * 1000,
  });
  const lessons = lessonsData ?? [];

  const createLesson = async (lessonData) => {
    const data = await handleSupabaseError(
      supabase
        .from('lessons')
        .insert([lessonData])
        .select()
        .single()
    );

    queryClient.invalidateQueries(['lessons']);
    return data;
  };

  const updateLesson = async ({ id, data }) => {
    await handleSupabaseError(
      supabase
        .from('lessons')
        .update(data)
        .eq('id', id)
    );

    queryClient.invalidateQueries(['lessons']);
  };

  const deleteLesson = async (id) => {
    await handleSupabaseError(
      supabase
        .from('lessons')
        .delete()
        .eq('id', id)
    );

    queryClient.invalidateQueries(['lessons']);
  };

  return {
    lessons,
    isLoading,
    error,
    createLesson,
    updateLesson,
    deleteLesson
  };
}