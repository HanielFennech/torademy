import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

// Gestion des erreurs Supabase
async function handleSupabaseError(promise) {
  const { data, error } = await promise;
  if (error) {
    console.error('Supabase error:', error.message, error.details || '', error.hint || '');
    throw new Error(error.message || 'Erreur Supabase inconnue');
  }
  return data;
}

export function useStudyGroups() {
  const queryClient = useQueryClient();

  const {
    data: studyGroupsData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['studyGroups'],
    queryFn: async () => {
      const groups = await handleSupabaseError(
        supabase.from('study_groups').select(`
          id, book_id, owner_name, owner_email, objective, is_public, end_date, created_at, slug,
          study_group_members(id, name, phone, joined_at),
          lesson_progress(lesson_id, member_id, completed_at)
        `)
      );

      if (!groups) return [];

      return groups.map(group => {
        const members = group.study_group_members || [];
        const progress = group.lesson_progress || [];

        return {
          ...group,
          study_group_members: undefined,
          lesson_progress_raw: undefined,
          members,
          lesson_progress: progress.reduce((acc, p) => {
            const lessonId = p.lesson_id;
            if (!acc[lessonId]) acc[lessonId] = [];
            acc[lessonId].push({
              member_id: p.member_id,
              completed_at: p.completed_at || null,
              name: members.find(m => m.id === p.member_id)?.name || 'Inconnu'
            });
            return acc;
          }, {})
        };
      });
    },
    staleTime: 3 * 60 * 1000
  });
  const studyGroups = studyGroupsData ?? [];

  const createStudyGroup = useMutation({
    mutationFn: async (data) =>
      handleSupabaseError(
        supabase.from('study_groups').insert([{
          book_id: data.bookId,
          owner_name: data.ownerName,
          owner_email: data.ownerEmail,
          objective: data.objective,
          is_public: data.isPublic,
          end_date: data.endDate || null
        }]).select().single()
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroups']);
    }
  });

  const addMember = useMutation({
    mutationFn: async ({ groupId, name, phone }) => {
      // 1. Get the group's book_id
      const group = await handleSupabaseError(
        supabase.from('study_groups').select('book_id').eq('id', groupId).single()
      );

      if (!group?.book_id) {
        throw new Error('Groupe invalide');
      }

      // 2. Add the member
      const member = await handleSupabaseError(
        supabase
          .from('study_group_members')
          .insert([{ group_id: groupId, name, phone }])
          .select()
          .single()
      );

      if (!member) {
        throw new Error("Erreur lors de l'ajout du membre");
      }

      // 3. Get all lessons for the book and its sub-books
      const { data: allBooks, error: booksError } = await supabase
        .from('books')
        .select('id, parent_book_id');

      if (booksError) throw booksError;

      // Function to find all sub-books recursively
      const findAllSubBooks = (parentId, books) => {
        const subBooks = books.filter(book => book.parent_book_id === parentId);
        let allSubBooks = [...subBooks];
        
        subBooks.forEach(subBook => {
          allSubBooks = [...allSubBooks, ...findAllSubBooks(subBook.id, books)];
        });
        
        return allSubBooks;
      };

      // Find all sub-books of the main book
      const subBooks = findAllSubBooks(group.book_id, allBooks || []);
      const allBookIds = [group.book_id, ...subBooks.map(book => book.id)];

      // Get all lessons for the main book and its sub-books
      const lessons = await handleSupabaseError(
        supabase.from('lessons').select('id').in('book_id', allBookIds)
      );

      if (!lessons?.length) {
        return member;
      }

      // 4. Create lesson_progress entries for each lesson
      await handleSupabaseError(
        supabase.from('lesson_progress').insert(
          lessons.map(lesson => ({
            group_id: groupId,
            lesson_id: lesson.id,
            member_id: member.id,
            completed_at: null
          }))
        )
      );

      return member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroups']);
    }
  });

  const markLessonCompleted = useMutation({
    mutationFn: async ({ groupId, lessonId, memberId }) =>
      handleSupabaseError(
        supabase
          .from('lesson_progress')
          .update({ completed_at: new Date().toISOString() })
          .match({ group_id: groupId, lesson_id: lessonId, member_id: memberId })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroups']);
    }
  });

  const deleteStudyGroup = useMutation({
    mutationFn: async (id) =>
      handleSupabaseError(
        supabase.from('study_groups').delete().eq('id', id)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroups']);
    }
  });

  return {
    studyGroups,
    isLoading,
    error,
    createStudyGroup: createStudyGroup.mutateAsync,
    addMember: addMember.mutateAsync,
    markLessonCompleted: markLessonCompleted.mutateAsync,
    deleteStudyGroup: deleteStudyGroup.mutateAsync,
    isCreating: createStudyGroup.isLoading,
    isAdding: addMember.isLoading,
    isMarking: markLessonCompleted.isLoading,
    isDeleting: deleteStudyGroup.isLoading
  };
}

// 🔹 Hook pour un seul groupe avec ses membres et progression
export function useStudyGroup(groupId) {
  return useQuery({
    queryKey: ['studyGroup', groupId],
    queryFn: async () => {
      const group = await handleSupabaseError(
        supabase.from('study_groups').select(`
          id, book_id, owner_name, owner_email, objective, is_public, end_date, created_at, slug,
          study_group_members(id, name, phone, joined_at),
          lesson_progress(lesson_id, member_id, completed_at)
        `).eq('id', groupId).single()
      );

      const members = group.study_group_members || [];
      const progress = group.lesson_progress || [];

      return {
        ...group,
        study_group_members: undefined,
        members,
        lesson_progress: progress.reduce((acc, p) => {
          const lessonId = p.lesson_id;
          if (!acc[lessonId]) acc[lessonId] = [];
          acc[lessonId].push({
            member_id: p.member_id,
            completed_at: p.completed_at,
            name: members.find(m => m.id === p.member_id)?.name || 'Inconnu'
          });
          return acc;
        }, {})
      };
    },
    enabled: !!groupId,
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000
  });
}