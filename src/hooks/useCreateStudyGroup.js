import { useMutation, useQueryClient } from '@tanstack/react-query';
import { studyGroupsRepository } from '../lib/repositories/studyGroups';
import { useAuth } from '../lib/auth/AuthContext';

export function useCreateStudyGroup() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const mutation = useMutation({
    mutationFn: (data) => studyGroupsRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['studyGroups']);
      queryClient.invalidateQueries(['userStudyGroups', user?.id]);
      queryClient.invalidateQueries(['userStudyGroupLessons', user?.id]);
    },
    onError: (error) => {
      console.error('Error creating study group:', error);
      throw error;
    }
  });

  return {
    createGroup: mutation.mutateAsync,
    isCreating: mutation.isLoading,
    error: mutation.error
  };
}