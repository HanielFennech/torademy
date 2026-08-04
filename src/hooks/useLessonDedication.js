import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';

/**
 * Hook to get the active dedication for a specific lesson
 * @param {string} lessonId - The lesson ID
 */
export function useLessonDedication(lessonId) {
  const [dedication, setDedication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDedication = async () => {
    if (!lessonId) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .rpc('get_active_dedication', { p_lesson_id: lessonId });
      if (error) throw error;
      setDedication(data && data.length > 0 ? data[0] : null);
    } catch (err) {
      console.error('Error fetching dedication:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDedication();

    const subscription = supabase
      .channel(`dedication_${lessonId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lesson_dedications',
          filter: `lesson_id=eq.${lessonId}`,
        },
        () => fetchDedication()
      )
      .subscribe();

    return () => subscription.unsubscribe();
  }, [lessonId]);

  // 👇 mode réactif : permet d'ajouter directement la nouvelle dédicace
  const setNewDedication = (newDedication) => {
    setDedication(newDedication);
  };

  return { dedication, loading, error, refetch: fetchDedication, setNewDedication };
}

/**
 * Hook to record a view for a dedication
 */
export function useRecordDedicationView() {
  const recordView = async (dedicationId, userId = null) => {
    try {
      const { data, error } = await supabase.rpc('record_dedication_view', {
        p_dedication_id: dedicationId,
        p_user_id: userId,
        p_ip_address: null,
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error recording view:', err);
      return false;
    }
  };

  return { recordView };
}

/**
 * Hook to record a spark (merit association) for a dedication
 */
export function useRecordDedicationSpark() {
  const [loading, setLoading] = useState(false);

  const recordSpark = async (dedicationId, userId = null) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('record_dedication_spark', {
        p_dedication_id: dedicationId,
        p_user_id: userId,
        p_ip_address: null,
      });

      if (error) throw error;
      return data; // Returns true if spark was recorded, false if already sparked
    } catch (err) {
      console.error('Error recording spark:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { recordSpark, loading };
}

/**
 * Hook to create a new dedication
 */
export function useCreateDedication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createDedication = async (dedicationData) => {
    try {
      setLoading(true);
      setError(null);

      const { lesson_id, dedication_type, recipient_name, custom_message, goal } = dedicationData;

      // Check if user can create a dedication (anti-spam)
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user) {
        throw new Error('Vous devez être connecté pour créer une dédicace');
      }

      const { data: canCreate, error: checkError } = await supabase.rpc(
        'can_create_dedication',
        { p_user_id: user.user.id }
      );

      if (checkError) throw checkError;

      if (!canCreate) {
        throw new Error('Vous avez déjà une dédicace active. Attendez 24h avant d\'en créer une nouvelle.');
      }

      // Create the dedication
      const starts_at = new Date();
      const ends_at = new Date(starts_at.getTime() + 24 * 60 * 60 * 1000); // +24h

      const { data, error: insertError } = await supabase
        .from('lesson_dedications')
        .insert([
          {
            lesson_id,
            user_id: user.user.id,
            dedication_type,
            recipient_name,
            custom_message: custom_message || null,
            goal: goal && goal > 0 ? goal : null,
            starts_at: starts_at.toISOString(),
            ends_at: ends_at.toISOString(),
          },
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      return data;
    } catch (err) {
      console.error('Error creating dedication:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createDedication, loading, error };
}

/**
 * Hook to get user's dedication history
 */
export function useUserDedicationHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const { data: user } = await supabase.auth.getUser();

        if (!user?.user) {
          setHistory([]);
          return;
        }

        const { data, error } = await supabase.rpc('get_user_dedication_history', {
          p_user_id: user.user.id,
        });

        if (error) throw error;

        setHistory(data || []);
      } catch (err) {
        console.error('Error fetching dedication history:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();

    // Subscribe to changes
    const subscription = supabase
      .channel('user_dedications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lesson_dedications',
        },
        () => {
          fetchHistory();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { history, loading, error };
}
