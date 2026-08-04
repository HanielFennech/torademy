import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';
import { format } from 'date-fns';

export function useHazara() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Récupérer les paramètres Hazara de l'utilisateur
  const { data: settings } = useQuery({
    queryKey: ['hazaraSettings', user?.id],
    queryFn: async () => {
      if (!user) return null;

      const data = await handleSupabaseError(
        supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()
      );

      // Si pas de paramètres, créer avec valeurs par défaut
      if (!data) {
        const newSettings = await handleSupabaseError(
          supabase
            .from('user_settings')
            .insert({
              user_id: user.id,
              hazara_enabled: true,
              hazara_notifications: true
            })
            .select()
            .single()
        );
        return newSettings;
      }

      return data;
    },
    enabled: !!user
  });

  // Récupérer les rappels Hazara du jour
  const { data: todayReminders = [], refetch: refetchReminders } = useQuery({
    queryKey: ['hazaraReminders', user?.id, new Date().toDateString()],
    queryFn: async () => {
      if (!user || !settings?.hazara_enabled) return [];

      const { data, error } = await supabase
        .rpc('get_user_hazara_reminders', {
          p_user_id: user.id,
          p_target_date: format(new Date(), 'yyyy-MM-dd')
        });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user && !!settings?.hazara_enabled,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000
  });

  // Récupérer tous les plannings Hazara de l'utilisateur
  const { data: allSchedules = [] } = useQuery({
    queryKey: ['hazaraSchedules', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const data = await handleSupabaseError(
        supabase
          .from('hazara_schedules')
          .select(`
            *,
            lesson:lessons(
              id, name, book_id,
              book:books(id, name)
            )
          `)
          .eq('user_id', user.id)
          .order('initial_completion_date', { ascending: false })
      );

      return data || [];
    },
    enabled: !!user
  });

  // Mettre à jour les paramètres Hazara
  const updateSettings = useMutation({
    mutationFn: async (newSettings) => {
      if (!user) throw new Error('User not authenticated');

      const data = await handleSupabaseError(
        supabase
          .from('user_settings')
          .upsert({
            user_id: user.id,
            ...newSettings
          })
          .select()
          .single()
      );

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['hazaraSettings', user?.id]);
      queryClient.invalidateQueries(['hazaraReminders', user?.id]);
    }
  });

  // Marquer une révision comme terminée
  const markRevisionCompleted = useMutation({
    mutationFn: async ({ scheduleId, revisionNumber }) => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .rpc('mark_hazara_revision_completed', {
          p_user_id: user.id,
          p_schedule_id: scheduleId,
          p_revision_number: revisionNumber
        });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['hazaraReminders', user?.id]);
      queryClient.invalidateQueries(['hazaraSchedules', user?.id]);
    }
  });

  // Statistiques Hazara
  const hazaraStats = React.useMemo(() => {
    if (!allSchedules.length) return { total: 0, completed: 0, inProgress: 0 };

    const total = allSchedules.length;
    const completed = allSchedules.filter(s => s.is_complete).length;
    const inProgress = total - completed;

    return { total, completed, inProgress };
  }, [allSchedules]);

  const toggleHazaraForLesson = useMutation({
    mutationFn: async ({ lessonId, disable }) => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .rpc('toggle_hazara_for_lesson', {
          p_user_id: user.id,
          p_lesson_id: lessonId,
          p_disable: disable
        });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['hazaraSchedules', user?.id]);
      queryClient.invalidateQueries(['hazaraReminders', user?.id]);
    }
  });

  // Récupérer les cours avec Hazara désactivée
  const { data: disabledLessons = [] } = useQuery({
    queryKey: ['hazaraDisabledLessons', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const data = await handleSupabaseError(
        supabase
          .from('user_hazara_disabled_lessons')
          .select(`
            lesson_id,
            disabled_at,
            lesson:lessons(
              id, name, book_id,
              book:books(id, name)
            )
          `)
          .eq('user_id', user.id)
          .order('disabled_at', { ascending: false })
      );

      return data || [];
    },
    enabled: !!user
  });

  return {
    settings,
    todayReminders,
    allSchedules,
    disabledLessons,
    hazaraStats,
    updateSettings: updateSettings.mutateAsync,
    markRevisionCompleted: markRevisionCompleted.mutateAsync,
    toggleHazaraForLesson: toggleHazaraForLesson.mutateAsync,
    isUpdatingSettings: updateSettings.isLoading,
    isMarkingRevision: markRevisionCompleted.isLoading,
    isTogglingHazara: toggleHazaraForLesson.isLoading,
    refetchReminders
  };
}