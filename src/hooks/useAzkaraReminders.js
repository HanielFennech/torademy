import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';
import { getUpcomingAzkarot } from '../utils/azkaraUtils';

export function useAzkaraReminders() {
  const { user } = useAuth();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadReminders();
    } else {
      setReminders([]);
      setLoading(false);
    }
  }, [user]);

  const loadReminders = async () => {
    try {
      const { data, error } = await supabase
        .from('azkarot')
        .select('*')
        .eq('user_id', user.id)
        .eq('notifications_enabled', true);

      if (error) throw error;

      const upcoming = getUpcomingAzkarot(data || []);
      const soon = upcoming.filter(item => item.daysUntil <= 7);

      setReminders(soon);
    } catch (error) {
      console.error('Error loading reminders:', error);
    } finally {
      setLoading(false);
    }
  };

  return { reminders, loading, refresh: loadReminders };
}
