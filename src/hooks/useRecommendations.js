import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';

export function useRecommendations(limit = 10) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();

      if (!user?.user?.id) {
        setRecommendations([]);
        return;
      }

      const { data, error: fetchError } = await supabase
        .rpc('get_user_recommendations', {
          p_user_id: user.user.id,
          p_limit: limit,
        });

      if (fetchError) throw fetchError;

      setRecommendations(data || []);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError(err.message);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [limit]);

  return {
    recommendations,
    loading,
    error,
    refetch: fetchRecommendations,
  };
}
