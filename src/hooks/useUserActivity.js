import { useCallback } from 'react';
import { supabase } from '../lib/supabase/client';

export function useUserActivity() {
  const logActivity = useCallback(async (activityType, data = {}) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user?.id) {
        console.log('No user logged in, skipping activity log');
        return;
      }

      const activityData = {
        user_id: user.user.id,
        activity_type: activityType,
        lesson_id: data.lessonId || null,
        book_id: data.bookId || null,
        search_query: data.searchQuery || null,
        metadata: data.metadata || {},
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('user_activity_log')
        .insert(activityData);

      if (error) {
        console.error('Error logging activity:', error);
      }
    } catch (err) {
      console.error('Error in logActivity:', err);
    }
  }, []);

  const logSearch = useCallback((query, metadata = {}) => {
    return logActivity('search', { searchQuery: query, metadata });
  }, [logActivity]);

  const logLessonView = useCallback((lessonId, metadata = {}) => {
    return logActivity('lesson_view', { lessonId, metadata });
  }, [logActivity]);

  const logLessonListen = useCallback((lessonId, metadata = {}) => {
    return logActivity('lesson_listen', { lessonId, metadata });
  }, [logActivity]);

  const logLessonComplete = useCallback((lessonId, metadata = {}) => {
    return logActivity('lesson_complete', { lessonId, metadata });
  }, [logActivity]);

  const logBookView = useCallback((bookId, metadata = {}) => {
    return logActivity('book_view', { bookId, metadata });
  }, [logActivity]);

  return {
    logSearch,
    logLessonView,
    logLessonListen,
    logLessonComplete,
    logBookView,
  };
}
