import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase/client';

const ACTIVITY_CATEGORIES = {
  Torah: 'Kodesh',
  Tefila: 'Kodesh',
  Travail: 'Life',
  Repas: 'Life',
  Loisirs: 'Rest',
  Dodo: 'Rest',
};

export function useTimeTracker() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_settings')
        .select('is_time_tracker_enabled')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setIsEnabled(data?.is_time_tracker_enabled || false);
    } catch (err) {
      console.error('Error loading time tracker settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadActiveSession = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.rpc('get_active_session', {
        p_user_id: user.id,
      });

      if (error) throw error;
      setActiveSession(data?.[0] || null);
    } catch (err) {
      console.error('Error loading active session:', err);
    }
  }, []);

  useEffect(() => {
    loadSettings();
    loadActiveSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        loadSettings();
        loadActiveSession();
      } else if (event === 'SIGNED_OUT') {
        setIsEnabled(false);
        setActiveSession(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [loadSettings, loadActiveSession]);

  const toggleEnabled = async (enabled) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('user_settings')
        .update({ is_time_tracker_enabled: enabled })
        .eq('user_id', user.id);

      if (error) throw error;
      setIsEnabled(enabled);

      if (!enabled && activeSession) {
        await stopSession();
      }
    } catch (err) {
      console.error('Error toggling time tracker:', err);
      throw err;
    }
  };

  const startSession = async (activityType, lessonId = null, notes = null) => {
    if (!isEnabled) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.rpc('stop_active_sessions', { p_user_id: user.id });

      const { data, error } = await supabase
        .from('time_tracking_sessions')
        .insert({
          user_id: user.id,
          activity_type: activityType,
          category: ACTIVITY_CATEGORIES[activityType],
          lesson_id: lessonId,
          notes: notes,
        })
        .select()
        .single();

      if (error) throw error;
      setActiveSession(data);
      return data;
    } catch (err) {
      console.error('Error starting session:', err);
      throw err;
    }
  };

  const stopSession = async () => {
    if (!activeSession) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('time_tracking_sessions')
        .update({ ended_at: new Date().toISOString() })
        .eq('id', activeSession.id);

      if (error) throw error;
      setActiveSession(null);
    } catch (err) {
      console.error('Error stopping session:', err);
      throw err;
    }
  };

  const getDailySummary = async (date = null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase.rpc('get_daily_time_summary', {
        p_user_id: user.id,
        p_date: date || new Date().toISOString().split('T')[0],
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error getting daily summary:', err);
      return null;
    }
  };

  const getDailyTimeline = async (date = null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase.rpc('get_daily_timeline', {
        p_user_id: user.id,
        p_date: date || new Date().toISOString().split('T')[0],
      });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error getting daily timeline:', err);
      return [];
    }
  };

  return {
    isEnabled,
    loading,
    activeSession,
    toggleEnabled,
    startSession,
    stopSession,
    getDailySummary,
    getDailyTimeline,
    refresh: loadActiveSession,
  };
}
