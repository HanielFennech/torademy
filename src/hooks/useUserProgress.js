import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';
import React from 'react';

export function useUserProgress() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get user's lesson progress
  const { data: completedLessons = [], isLoading } = useQuery({
    queryKey: ['userProgress', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const data = await handleSupabaseError(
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
          .order('completed_at', { ascending: false })
      );

      return data || [];
    },
    enabled: !!user
  });

  // Get user's achievements
  const { data: achievements = [] } = useQuery({
    queryKey: ['userAchievements', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const data = await handleSupabaseError(
        supabase
          .from('user_achievements')
          .select('*')
          .eq('user_id', user.id)
          .order('earned_at', { ascending: false })
      );

      return data || [];
    },
    enabled: !!user
  });

  // Get progress summary
  const { data: progressSummary } = useQuery({
    queryKey: ['userProgressSummary', user?.id],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .rpc('get_user_progress_summary', { user_id_param: user.id });

      if (error) throw error;
      return data?.[0] || null;
    },
    enabled: !!user
  });

  // Mark lesson as completed
  const markLessonCompleted = useMutation({
    mutationFn: async (lessonId) => {
      if (!user) throw new Error('User not authenticated');

      const data = await handleSupabaseError(
        supabase
          .from('user_lesson_progress')
          .upsert({
            user_id: user.id,
            lesson_id: lessonId,
            completed_at: new Date().toISOString()
          }, {
            onConflict: 'user_id,lesson_id'
          })
          .select()
          .single()
      );

      return data;
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries(['userProgress', user?.id]);
      queryClient.invalidateQueries(['userAchievements', user?.id]);
      queryClient.invalidateQueries(['userProgressSummary', user?.id]);
      queryClient.invalidateQueries(['hazaraSettings', user?.id]);
      queryClient.invalidateQueries(['hazaraReminders', user?.id]);
      queryClient.invalidateQueries(['userStudyGroupLessons']);
      queryClient.invalidateQueries({ queryKey: ['myInProgressLessons'] });
      queryClient.invalidateQueries(['allCompletedLessons']);
    }
  });

  // Check if lesson is completed
  const isLessonCompleted = (lessonId) => {
    return completedLessons.some(progress => progress.lesson_id === lessonId);
  };

  // Get completed books
  const completedBooks = React.useMemo(() => {
    const bookCompletions = new Map();
    
    completedLessons.forEach(progress => {
      const book = progress.lesson?.book;
      if (book) {
        if (!bookCompletions.has(book.id)) {
          bookCompletions.set(book.id, {
            book,
            completedLessons: 0,
            lastCompleted: progress.completed_at
          });
        }
        bookCompletions.get(book.id).completedLessons++;
      }
    });

    return Array.from(bookCompletions.values());
  }, [completedLessons]);

  return {
    completedLessons,
    achievements,
    progressSummary,
    completedBooks,
    isLoading,
    markLessonCompleted: markLessonCompleted.mutateAsync,
    isMarkingCompleted: markLessonCompleted.isLoading,
    isLessonCompleted
  };
}