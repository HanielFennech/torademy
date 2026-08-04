import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';

export function useUserStudyGroups() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Récupérer les groupes d'étude de l'utilisateur
  const { data: userGroups = [], isLoading, error } = useQuery({
    queryKey: ['userStudyGroups', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .rpc('get_user_study_groups', { p_user_id: user.id });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user
  });

  // Rejoindre un groupe d'étude avec le nom de l'utilisateur
  const joinGroupWithEmail = useMutation({
    mutationFn: async ({ groupId, phone = '' }) => {
      if (!user) throw new Error('User not authenticated');

      const { data: member, error: memberError } = await supabase
        .from('study_group_members')
        .insert([{
          group_id: groupId,
          name: user.name,
          phone: phone,
          user_id: user.id
        }])
        .select()
        .single();

      if (memberError) throw memberError;

      return member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['userStudyGroups', user?.id]);
      queryClient.invalidateQueries(['studyGroups']);
    }
  });

  // Quitter un groupe d'étude
  const leaveGroup = useMutation({
    mutationFn: async (groupId) => {
      if (!user) throw new Error('User not authenticated');

      // Supprimer l'adhésion dans user_study_group_memberships
      const { error: membershipError } = await supabase
        .from('user_study_group_memberships')
        .delete()
        .eq('user_id', user.id)
        .eq('group_id', groupId);

      if (membershipError) throw membershipError;

      // Supprimer le membre correspondant dans study_group_members
      const { error: memberError } = await supabase
        .from('study_group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('name', user.name);

      if (memberError) throw memberError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['userStudyGroups', user?.id]);
      queryClient.invalidateQueries(['studyGroups']);
    }
  });

  return {
    userGroups,
    isLoading,
    error,
    joinGroupWithEmail: joinGroupWithEmail.mutateAsync,
    leaveGroup: leaveGroup.mutateAsync,
    isJoining: joinGroupWithEmail.isLoading,
    isLeaving: leaveGroup.isLoading
  };
}
