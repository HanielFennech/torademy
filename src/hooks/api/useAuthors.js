import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authorsRepository } from '../../lib/repositories/authors';

export function useAuthors() {
  const queryClient = useQueryClient();

  const { data: authorsData, isLoading, error } = useQuery({
    queryKey: ['authors'],
    queryFn: () => authorsRepository.getAll(),
    staleTime: 5000
  });
  const authors = authorsData ?? [];

  const createAuthor = useMutation({
    mutationFn: (data) => authorsRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['authors']);
    }
  });

  const updateAuthor = useMutation({
    mutationFn: ({ id, data }) => authorsRepository.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['authors']);
    }
  });

  const deleteAuthor = useMutation({
    mutationFn: (id) => authorsRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['authors']);
    }
  });

  return {
    authors,
    isLoading,
    error,
    createAuthor: createAuthor.mutateAsync,
    updateAuthor: updateAuthor.mutateAsync,
    deleteAuthor: deleteAuthor.mutateAsync,
    isCreating: createAuthor.isLoading,
    isUpdating: updateAuthor.isLoading,
    isDeleting: deleteAuthor.isLoading
  };
}