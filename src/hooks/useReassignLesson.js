import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useReassignLesson(groupId) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ name, phone = '', lessonId, userId }) => {
      // 1. Supprimer tous les lesson_progress non terminés pour cette leçon
      const { error: deleteError } = await supabase
        .from('lesson_progress')
        .delete()
        .eq('group_id', groupId)
        .eq('lesson_id', lessonId)
        .is('completed_at', null);

      if (deleteError) throw deleteError;

      // 2. Vérifier si le membre existe déjà
      let memberQuery = supabase
        .from('study_group_members')
        .select('id')
        .eq('group_id', groupId)
        .eq('name', name);
      if (userId) memberQuery = memberQuery.eq('user_id', userId);
      const { data: existingMember } = await memberQuery.maybeSingle();

      let memberId;

      if (existingMember) {
        memberId = existingMember.id;
      } else {
        // 3. Créer un nouveau membre s'il n'existe pas
        const memberData = { group_id: groupId, name, phone };
        if (userId) memberData.user_id = userId;
        const { data: newMember, error: memberError } = await supabase
          .from('study_group_members')
          .insert([memberData])
          .select()
          .single();

        if (memberError) throw memberError;
        memberId = newMember.id;
      }

      // 4. Créer le nouveau lesson_progress
      const { error: progressError } = await supabase
        .from('lesson_progress')
        .insert([{
          group_id: groupId,
          lesson_id: lessonId,
          member_id: memberId,
          completed_at: null
        }]);

      if (progressError) throw progressError;

      return { memberId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroup', groupId]);
    }
  });

  return {
    reassignLesson: mutation.mutateAsync,
    isReassigning: mutation.isPending,
    error: mutation.error
  };
}
