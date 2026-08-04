import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';
import { useBooks } from './api';

export function useStudyGroup(groupId) {
  const { books } = useBooks();
  
  const { data: group, isLoading, error } = useQuery({
    queryKey: ['studyGroup', groupId],
    queryFn: async () => {
      // Get the group by slug or id
      let query = supabase.from('study_groups').select('*');

      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(groupId);

      if (isUUID) {
        query = query.eq('id', groupId);
      } else {
        query = query.eq('slug', groupId);
      }

      const { data: group, error: groupError } = await query.single();
      if (groupError) throw groupError;
      if (!group) throw new Error('Study group not found');

      // Get members (using the actual group ID, not the slug)
      const { data: members, error: membersError } = await supabase
        .from('study_group_members')
        .select('id, name, phone, joined_at')
        .eq('group_id', group.id);
      if (membersError) throw membersError;

      // Get lesson progress with member data joined (using the actual group ID, not the slug)
      const { data: progress, error: progressError } = await supabase
        .from('lesson_progress')
        .select('lesson_id, member_id, completed_at')
        .eq('group_id', group.id);
      if (progressError) throw progressError;

      const book = books?.find(b => b.id === group.book_id);

      // Process lesson progress to include member names
      const processedProgress = {};
      if (progress) {
        for (const p of progress) {
          if (!processedProgress[p.lesson_id]) {
            processedProgress[p.lesson_id] = [];
          }
          
          const member = members.find(m => m.id === p.member_id);
          processedProgress[p.lesson_id].push({
            member_id: p.member_id,
            completed_at: p.completed_at,
            name: member?.name || 'Inconnu'
          });
        }
      }

      return {
        ...group,
        book,
        members: members || [],
        lesson_progress: processedProgress
      };
    },
    enabled: !!groupId,
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000
  });

  // Separate query for completion status using your SQL logic
  const { data: completionStatus } = useQuery({
    queryKey: ['studyGroupCompletion', group?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('check_group_completion', {
        _group_id: group.id
      });
      if (error) {
        console.error('Error checking completion:', error);
        return false;
      }
      return data || false;
    },
    enabled: !!group?.id,
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000
  });

  return {
    group,
    isLoading,
    error,
    isAllCompleted: completionStatus || false
  };
}
