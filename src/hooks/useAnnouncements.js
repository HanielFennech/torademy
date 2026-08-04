import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, handleSupabaseError } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';

const VIEWED_ANNOUNCEMENTS_KEY = 'torademy_viewed_announcements';

function getViewedAnnouncementsFromStorage() {
  try {
    const viewed = localStorage.getItem(VIEWED_ANNOUNCEMENTS_KEY);
    return viewed ? JSON.parse(viewed) : [];
  } catch {
    return [];
  }
}

function addViewedAnnouncementToStorage(announcementId) {
  try {
    const viewed = getViewedAnnouncementsFromStorage();
    if (!viewed.includes(announcementId)) {
      viewed.push(announcementId);
      localStorage.setItem(VIEWED_ANNOUNCEMENTS_KEY, JSON.stringify(viewed));
    }
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

export function useAnnouncements() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: unviewedAnnouncements = [], isLoading } = useQuery({
    queryKey: ['unviewedAnnouncements', user?.id],
    queryFn: async () => {
      if (user) {
        const { data, error } = await supabase
          .rpc('get_unviewed_announcements', {
            p_user_id: user.id
          });

        if (error) throw error;
        return data || [];
      } else {
        const { data, error } = await supabase
          .from('admin_announcements')
          .select('*')
          .eq('is_active', true)
          .lte('start_date', new Date().toISOString())
          .gte('end_date', new Date().toISOString())
          .order('created_at', { ascending: false });

        if (error) throw error;

        const viewedIds = getViewedAnnouncementsFromStorage();
        return (data || []).filter(announcement => !viewedIds.includes(announcement.id));
      }
    },
    refetchInterval: 5 * 60 * 1000
  });

  const { data: allAnnouncements = [] } = useQuery({
    queryKey: ['allAnnouncements'],
    queryFn: async () => {
      const data = await handleSupabaseError(
        supabase
          .from('admin_announcements')
          .select('*')
          .order('created_at', { ascending: false })
      );

      return data || [];
    },
    enabled: !!user
  });

  const markAsViewed = useMutation({
    mutationFn: async (announcementId) => {
      if (user) {
        const data = await handleSupabaseError(
          supabase
            .from('user_announcement_views')
            .insert({
              user_id: user.id,
              announcement_id: announcementId
            })
        );
        return data;
      } else {
        addViewedAnnouncementToStorage(announcementId);
        return null;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['unviewedAnnouncements', user?.id]);
    }
  });

  const createAnnouncement = useMutation({
    mutationFn: async (announcement) => {
      if (!user) throw new Error('User not authenticated');

      const data = await handleSupabaseError(
        supabase
          .from('admin_announcements')
          .insert({
            ...announcement,
            created_by: user.id
          })
          .select()
          .single()
      );

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allAnnouncements']);
      queryClient.invalidateQueries(['unviewedAnnouncements']);
    }
  });

  const updateAnnouncement = useMutation({
    mutationFn: async ({ id, ...announcement }) => {
      const data = await handleSupabaseError(
        supabase
          .from('admin_announcements')
          .update(announcement)
          .eq('id', id)
          .select()
          .single()
      );

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allAnnouncements']);
      queryClient.invalidateQueries(['unviewedAnnouncements']);
    }
  });

  const deleteAnnouncement = useMutation({
    mutationFn: async (id) => {
      await handleSupabaseError(
        supabase
          .from('admin_announcements')
          .delete()
          .eq('id', id)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['allAnnouncements']);
      queryClient.invalidateQueries(['unviewedAnnouncements']);
    }
  });

  return {
    unviewedAnnouncements,
    allAnnouncements,
    isLoading,
    markAsViewed: markAsViewed.mutateAsync,
    createAnnouncement: createAnnouncement.mutateAsync,
    updateAnnouncement: updateAnnouncement.mutateAsync,
    deleteAnnouncement: deleteAnnouncement.mutateAsync,
    isMarkingViewed: markAsViewed.isPending,
    isCreating: createAnnouncement.isPending,
    isUpdating: updateAnnouncement.isPending,
    isDeleting: deleteAnnouncement.isPending
  };
}
