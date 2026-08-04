import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useThemes() {
  const queryClient = useQueryClient();

  const { data: rawThemesData, isLoading, error } = useQuery({
    queryKey: ['themes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('themes')
        .select('*');

      if (error) throw error;
      return data || [];
    }
  });
  const rawThemes = rawThemesData ?? [];

  // ⚠️ Filtrage des thèmes invalides (ex: sans ID)
  const themes = rawThemes.filter(t => t && t.id);

  const createTheme = async (themeData) => {
    const { data, error } = await supabase
      .from('themes')
      .insert([themeData])
      .select()
      .single();

    if (error) throw error;
    queryClient.invalidateQueries(['themes']);
    return data;
  };

  const updateTheme = async ({ id, data }) => {
    const { error } = await supabase
      .from('themes')
      .update(data)
      .eq('id', id);

    if (error) throw error;
    queryClient.invalidateQueries(['themes']);
  };

  const deleteTheme = async (id) => {
    const { error } = await supabase
      .from('themes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    queryClient.invalidateQueries(['themes']);
  };

  return {
    themes,
    isLoading,
    error,
    createTheme,
    updateTheme,
    deleteTheme
  };
}
