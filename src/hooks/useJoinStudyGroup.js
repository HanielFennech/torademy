import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';

export function useJoinStudyGroup(groupId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const mutation = useMutation({
    mutationFn: async ({ name, phone = '', lessonId, userId }) => {
      const linkedUserId = userId || user?.id;

      // Si l'utilisateur est connecté et utilise son nom, vérifier s'il n'est pas déjà membre
      if (linkedUserId && (name === user.name || name === user.email || userId)) {
        let memberQuery = supabase
          .from('study_group_members')
          .select('id')
          .eq('group_id', groupId)
          .eq('user_id', linkedUserId);
        const { data: existingMember } = await memberQuery.maybeSingle();

        if (existingMember) {
          // L'utilisateur est déjà membre, juste créer l'entrée lesson_progress
          const { error: progressError } = await supabase
            .from('lesson_progress')
            .insert([{
              group_id: groupId,
              lesson_id: lessonId,
              member_id: existingMember.id,
              completed_at: null
            }]);

          if (progressError) throw progressError;
          return existingMember;
        }
      }

      // 1. Add member
      const memberData = {
        group_id: groupId,
        name,
        phone
      };

      // Si l'utilisateur est connecté, ajouter son user_id
      if (linkedUserId) {
        memberData.user_id = linkedUserId;
      }

      const { data: member, error: memberError } = await supabase
        .from('study_group_members')
        .insert([memberData])
        .select()
        .single();

      if (memberError) throw memberError;

      // 2. Create lesson_progress entry for the selected lesson
      const { error: progressError } = await supabase
        .from('lesson_progress')
        .insert([{
          group_id: groupId,
          lesson_id: lessonId,
          member_id: member.id,
          completed_at: null
        }]);

      if (progressError) throw progressError;

      return member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroup', groupId]);
      queryClient.invalidateQueries(['userStudyGroups', user?.id]);
      queryClient.invalidateQueries(['userStudyGroupLessons', user?.id]);
    }
  });

  return {
    joinGroup: mutation.mutateAsync,
    isJoining: mutation.isLoading,
    error: mutation.error
  };
}