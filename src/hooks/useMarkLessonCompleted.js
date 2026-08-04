import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useMarkLessonCompleted(groupId) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (lessonId) => {
      // Get the member ID from the existing progress
      const { data: progress, error: progressError } = await supabase
        .from('lesson_progress')
        .select('member_id')
        .eq('group_id', groupId)
        .eq('lesson_id', lessonId)
        .single();

      if (progressError) throw new Error('Progress not found');
      if (!progress?.member_id) throw new Error('Member not found');

      // Update the completion status
      const { error } = await supabase
        .from('lesson_progress')
        .update({ completed_at: new Date().toISOString() })
        .eq('group_id', groupId)
        .eq('lesson_id', lessonId)
        .eq('member_id', progress.member_id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroup', groupId]);
      queryClient.invalidateQueries(['userStudyGroupLessons']);
      queryClient.invalidateQueries({ queryKey: ['myInProgressLessons'] });
    }
  });

  return {
    markCompleted: mutation.mutateAsync,
    isMarking: mutation.isLoading,
    error: mutation.error
  };
}