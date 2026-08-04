import { useQuery } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';

export function useMyInProgressLessons() {
  const { user } = useAuth();

  const { data: inProgressLessons = [], isLoading, error } = useQuery({
    queryKey: ['myInProgressLessons', user?.id],
    queryFn: async () => {
      if (!user) return [];

      // 1. Get lessons from study groups (claimed but not completed)
      const { data: groupData, error: groupError } = await supabase
        .rpc('get_user_study_group_lessons', {
          p_user_id: user.id
        });

      if (groupError) {
        console.error('Error fetching study group lessons:', groupError);
      }

      const groupLessons = (groupData || [])
        .filter(lesson => lesson.is_claimed_by_me && !lesson.is_completed)
        .map(lesson => ({
          lessonId: lesson.lesson_id,
          lessonName: lesson.lesson_name,
          chapterName: lesson.chapter_name,
          bookName: lesson.book_name,
          groupId: lesson.group_id,
          groupName: lesson.group_name,
          type: 'study_group',
          startedAt: null
        }));

      // 2. Get lessons started individually but not completed
      const individualLessons = await handleSupabaseError(
        supabase
          .from('user_lesson_progress')
          .select(`
            lesson_id,
            started_at,
            completed_at,
            lesson:lessons(
              id, name,
              chapter:chapters(name),
              book:books(id, name)
            )
          `)
          .eq('user_id', user.id)
          .is('completed_at', null)
      );

      const formattedIndividualLessons = (individualLessons || []).map(progress => ({
        lessonId: progress.lesson_id,
        lessonName: progress.lesson?.name,
        chapterName: progress.lesson?.chapter?.name,
        bookName: progress.lesson?.book?.name,
        type: 'individual',
        startedAt: progress.started_at
      }));

      // Get completed lesson IDs to filter out from groupLessons
      const completedLessonIds = new Set(
        (await handleSupabaseError(
          supabase
            .from('user_lesson_progress')
            .select('lesson_id')
            .eq('user_id', user.id)
            .not('completed_at', 'is', null)
        ) || []).map(p => p.lesson_id)
      );

      // Filter out completed lessons from groupLessons
      const filteredGroupLessons = groupLessons.filter(
        lesson => !completedLessonIds.has(lesson.lessonId)
      );

      // 3. Combine both and remove duplicates (prefer study group version)
      const allLessons = [...filteredGroupLessons, ...formattedIndividualLessons];
      const uniqueLessons = new Map();

      allLessons.forEach(lesson => {
        const existing = uniqueLessons.get(lesson.lessonId);
        // Prefer study group lessons over individual
        if (!existing || (existing.type === 'individual' && lesson.type === 'study_group')) {
          uniqueLessons.set(lesson.lessonId, lesson);
        }
      });

      // Sort by started date (most recent first), with study group lessons first if no date
      return Array.from(uniqueLessons.values()).sort((a, b) => {
        if (a.startedAt && b.startedAt) {
          return new Date(b.startedAt) - new Date(a.startedAt);
        }
        if (a.startedAt) return -1;
        if (b.startedAt) return 1;
        return 0;
      });
    },
    enabled: !!user,
    staleTime: 3 * 60 * 1000,
    refetchInterval: 3 * 60 * 1000
  });

  return {
    inProgressLessons,
    isLoading,
    error
  };
}
