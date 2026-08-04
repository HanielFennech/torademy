import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';

export function useSearchSettings() {
  const [settings, setSettings] = useState({
    use_vector_search: true,
    use_fallback_search: true,
    vector_similarity_threshold: 0.3,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('search_settings')
        .select('*')
        .single();

      if (fetchError) throw fetchError;

      if (data) {
        setSettings({
          use_vector_search: data.use_vector_search,
          use_fallback_search: data.use_fallback_search,
          vector_similarity_threshold: data.vector_similarity_threshold,
        });
      }
    } catch (err) {
      console.error('Error fetching search settings:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates) => {
    try {
      const { data, error: updateError } = await supabase
        .from('search_settings')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
          updated_by: (await supabase.auth.getUser()).data.user?.id,
        })
        .eq('id', (await supabase.from('search_settings').select('id').single()).data.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setSettings({
        use_vector_search: data.use_vector_search,
        use_fallback_search: data.use_fallback_search,
        vector_similarity_threshold: data.vector_similarity_threshold,
      });

      return { success: true };
    } catch (err) {
      console.error('Error updating search settings:', err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    error,
    updateSettings,
    refetch: fetchSettings,
  };
}
