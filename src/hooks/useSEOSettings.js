import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useSEOSettings() {
  return useQuery({
    queryKey: ['seo-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('seo_settings')
        .select('*');

      if (error) throw error;

      const settings = {};
      data.forEach(setting => {
        settings[setting.key] = setting.value;
      });

      return settings;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function usePageSEO(pageType, pageId) {
  return useQuery({
    queryKey: ['page-seo', pageType, pageId],
    queryFn: async () => {
      if (!pageType || !pageId) return null;

      const { data, error } = await supabase
        .from('page_seo_metadata')
        .select('*')
        .eq('page_type', pageType)
        .eq('page_id', pageId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!pageType && !!pageId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateSEOSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ key, value }) => {
      const { data, error } = await supabase
        .from('seo_settings')
        .upsert({ key, value }, { onConflict: 'key' })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seo-settings'] });
    },
  });
}

export function useUpdatePageSEO() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageType, pageId, metadata }) => {
      const { data, error } = await supabase
        .from('page_seo_metadata')
        .upsert({
          page_type: pageType,
          page_id: pageId,
          ...metadata,
        }, { onConflict: 'page_type,page_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['page-seo', variables.pageType, variables.pageId]
      });
    },
  });
}

export function useBulkUpdatePageSEO() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pages) => {
      const { data, error } = await supabase
        .from('page_seo_metadata')
        .upsert(pages, { onConflict: 'page_type,page_id' })
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page-seo'] });
    },
  });
}
