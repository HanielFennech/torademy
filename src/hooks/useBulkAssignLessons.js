import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useBulkAssignLessons(groupId) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ lessonIds, memberName, memberPhone = '', memberUserId, action }) => {
      const actualGroupId = await resolveActualGroupId(groupId);

      let memberId;
      let query = supabase
        .from('study_group_members')
        .select('id')
        .eq('group_id', actualGroupId)
        .eq('name', memberName);
      if (memberUserId) query = query.eq('user_id', memberUserId);
      const { data: existingMember } = await query.maybeSingle();

      if (existingMember) {
        memberId = existingMember.id;
      } else {
        const memberData = { group_id: actualGroupId, name: memberName, phone: memberPhone };
        if (memberUserId) memberData.user_id = memberUserId;
        const { data: newMember, error: memberError } = await supabase
          .from('study_group_members')
          .insert([memberData])
          .select()
          .single();
        if (memberError) throw memberError;
        memberId = newMember.id;
      }

      if (action === 'assign') {
        const rows = lessonIds.map(lessonId => ({
          group_id: actualGroupId,
          lesson_id: lessonId,
          member_id: memberId,
          completed_at: null,
        }));
        const { error: insertError } = await supabase
          .from('lesson_progress')
          .upsert(rows, { onConflict: 'group_id,lesson_id,member_id' });
        if (insertError) throw insertError;
      } else if (action === 'unassign') {
        for (const lessonId of lessonIds) {
          await supabase
            .from('lesson_progress')
            .delete()
            .eq('group_id', actualGroupId)
            .eq('lesson_id', lessonId)
            .eq('member_id', memberId)
            .is('completed_at', null);
        }
      }

      return { memberId, count: lessonIds.length };
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroup', groupId]);
    },
  });

  return {
    bulkAssign: mutation.mutateAsync,
    isBulkAssigning: mutation.isPending,
    bulkError: mutation.error,
  };
}

async function resolveActualGroupId(groupId) {
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(groupId);
  if (isUUID) return groupId;
  const { data, error } = await supabase
    .from('study_groups')
    .select('id')
    .eq('slug', groupId)
    .single();
  if (error) throw error;
  return data.id;
}