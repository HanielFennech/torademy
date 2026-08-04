import { useQuery } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';

export function useAllCompletedLessons() {
  const { user } = useAuth();

  const { data: allCompletedLessons = [], isLoading } = useQuery({
    queryKey: ['allCompletedLessons', user?.id],
    queryFn: async () => {
      if (!user) return [];

      // Get lessons completed individually (user_lesson_progress)
      const individualLessons = await handleSupabaseError(
        supabase
          .from('user_lesson_progress')
          .select(`
            lesson_id,
            completed_at,
            lesson:lessons(
              id, name, book_id,
              book:books(id, name, image_url)
            )
          `)
          .eq('user_id', user.id)
      );

      // Get lessons completed in study groups
      const { data: studyGroupLessons, error } = await supabase
        .rpc('get_user_study_group_lessons', {
          p_user_id: user.id
        });

      if (error) {
        console.error('Error fetching study group lessons:', error);
      }

      // Filter study group lessons to only completed ones
      const completedGroupLessons = (studyGroupLessons || [])
        .filter(lesson => lesson.is_completed)
        .map(lesson => ({
          lesson_id: lesson.lesson_id,
          completed_at: lesson.completed_at,
          lesson: {
            id: lesson.lesson_id,
            name: lesson.lesson_name,
            book_id: lesson.book_id,
            book: {
              id: lesson.book_id,
              name: lesson.book_name,
              image_url: null
            }
          },
          from_study_group: true,
          group_name: lesson.group_name
        }));

      // Combine both sources and deduplicate by lesson_id
      const allLessons = [...(individualLessons || []), ...completedGroupLessons];

      // Remove duplicates, keeping the most recent completion
      const uniqueLessons = new Map();
      allLessons.forEach(lesson => {
        const existing = uniqueLessons.get(lesson.lesson_id);
        if (!existing || new Date(lesson.completed_at) > new Date(existing.completed_at)) {
          uniqueLessons.set(lesson.lesson_id, lesson);
        }
      });

      // Sort by completion date (most recent first)
      return Array.from(uniqueLessons.values())
        .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000
  });

  return {
    allCompletedLessons,
    isLoading
  };
}
