import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

const defaultSettings = {
  mode: 'latest',
  customLessons: []
};

export function useBannerSettings() {
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    error
  } = useQuery({
    queryKey: ['bannerSettings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'banner')
        .limit(1);

      if (error) throw error;

      const settings = data?.[0]?.value;
      return settings || defaultSettings;
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (newSettings) => {
      const { error } = await supabase
        .from('settings')
        .upsert({
          key: 'banner',
          value: newSettings
        });

      if (error) throw error;
      return newSettings;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['bannerSettings']);
    }
  });

  return {
    settings: data || defaultSettings,
    isLoading,
    error,
    updateSettings: updateMutation.mutateAsync,
    isUpdating: updateMutation.isLoading
  };
}
