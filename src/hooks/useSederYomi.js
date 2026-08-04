import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';
import { useState } from 'react';
import { addDays, subDays, format } from 'date-fns';

export function useSederYomi() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Format date for query key
  const formattedDate = format(selectedDate, 'yyyy-MM-dd');
  
  // Get user's subscription
  const { data: subscription, isLoading } = useQuery({
    queryKey: ['sederYomi', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const data = await handleSupabaseError(
        supabase
          .from('seder_yomi_subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()
      );

      return data;
    },
    enabled: !!user
  });

  // Get lessons for the selected date
  const { data: dateLessons = [], refetch: refetchLessons } = useQuery({
    queryKey: ['sederYomiLessons', user?.id, subscription?.id, formattedDate],
    queryFn: async () => {
      if (!user || !subscription) return [];
      
      try {
        console.log(`[useSederYomi] Fetching lessons for user: ${user.id}, date: ${formattedDate}`);
        const { data, error } = await supabase
          .rpc('get_lessons_by_date', { 
            user_id_param: user.id,
            target_date: formattedDate
          });

        if (error) {
          console.error('[useSederYomi] RPC error:', error);
          throw error;
        }
        
        console.log('[useSederYomi] Lessons data:', data);
        return data || [];
      } catch (error) {
        console.error('Error fetching lessons:', error);
        return [];
      }
    },
    enabled: !!user && !!subscription,
    refetchInterval: 3 * 60 * 1000,
    staleTime: 3 * 60 * 1000
  });

  // Get today's lessons (current date)
  const { data: todayLessons = [] } = useQuery({
    queryKey: ['sederYomiLessons', user?.id, subscription?.id, format(new Date(), 'yyyy-MM-dd')],
    queryFn: async () => {
      if (!user || !subscription) return [];
      
      try {
        const { data, error } = await supabase
          .rpc('get_lessons_by_date', { 
            user_id_param: user.id,
            target_date: format(new Date(), 'yyyy-MM-dd')
          });

        if (error) {
          console.error('[useSederYomi] RPC error:', error);
          throw error;
        }
        
        return data || [];
      } catch (error) {
        console.error('Error fetching today lessons:', error);
        return [];
      }
    },
    enabled: !!user && !!subscription,
    staleTime: 3 * 60 * 1000
  });

  // Create or update subscription mutation
  const createSubscription = useMutation({
    mutationFn: async (data) => {
      console.log("Creating/updating subscription with data:", data);
      
      // Ensure we're not sending undefined values
      const cleanData = {
        user_id: user.id,
        type: data.type || 'classic',
        book_ids: data.book_ids || [],
        study_days: data.study_days || [0,1,2,3,4,5,6],
        classic_books: data.classic_books || null
      };
      
      const subscriptionData = await handleSupabaseError(
        supabase
          .from('seder_yomi_subscriptions')
          .upsert(cleanData, {
            onConflict: 'user_id',
            ignoreDuplicates: false
          })
          .select()
          .single()
      );

      return subscriptionData;
    },
    onSuccess: () => {
      // Invalider les requêtes pour forcer un rafraîchissement
      queryClient.invalidateQueries(['sederYomi']);
      queryClient.invalidateQueries(['sederYomiLessons']);
      
      // Forcer un rafraîchissement immédiat des données
      queryClient.refetchQueries(['sederYomi', user?.id]);
      queryClient.refetchQueries(['sederYomiLessons', user?.id]);
    },
    onError: (error) => {
      console.error("Error creating/updating subscription:", error);
    }
  });

  // Mark lesson as completed mutation
  const markLessonCompleted = useMutation({
    mutationFn: async (lessonId) => {
      if (!subscription) {
        throw new Error('No subscription found');
      }

      console.log('[useSederYomi] Marking lesson as completed:', { lessonId, subscriptionId: subscription.id });

      const progress = await handleSupabaseError(
        supabase
          .from('seder_yomi_progress')
          .upsert([{
            subscription_id: subscription.id,
            lesson_id: lessonId,
            completed_at: new Date().toISOString()
          }], {
            onConflict: 'subscription_id,lesson_id',
            ignoreDuplicates: false
          })
          .select()
          .single()
      );

      console.log('[useSederYomi] Progress saved:', progress);
      return progress;
    },
    onSuccess: async (data, lessonId) => {
      console.log('[useSederYomi] Lesson marked as completed successfully:', lessonId);
      
      // Invalider et rafraîchir immédiatement les leçons
      await queryClient.invalidateQueries(['sederYomiLessons']);
      
      // Forcer un rafraîchissement immédiat
      await refetchLessons();
      
      // Aussi rafraîchir après un petit délai pour s'assurer que la DB est à jour
      setTimeout(() => {
        console.log('[useSederYomi] Delayed refetch');
        refetchLessons();
      }, 1000);
    },
    onError: (error) => {
      console.error("Error marking lesson as completed:", error);
    }
  });

  // Navigation functions
  const goToPreviousDay = () => {
    setSelectedDate(prev => subDays(prev, 1));
  };

  const goToNextDay = () => {
    const tomorrow = addDays(selectedDate, 1);
    const today = new Date();
    
    // Ne pas permettre de naviguer au-delà d'aujourd'hui
    if (tomorrow <= today) {
      setSelectedDate(tomorrow);
    }
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  return {
    subscription,
    todayLessons,
    dateLessons,
    selectedDate,
    isLoading,
    createSubscription: createSubscription.mutateAsync,
    markLessonCompleted: markLessonCompleted.mutateAsync,
    isCreating: createSubscription.isLoading,
    isMarking: markLessonCompleted.isLoading,
    error: createSubscription.error || markLessonCompleted.error,
    goToPreviousDay,
    goToNextDay,
    goToToday
  };
}