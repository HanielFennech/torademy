import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function useUsers() {
  const queryClient = useQueryClient();

  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      // Query the user_roles_view instead of all_users_with_roles
      const { data, error } = await supabase
        .from('user_roles_view')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform the data to match the expected format
      return (data || []).map(user => ({
        id: user.user_id,
        name: `User ${user.user_id.slice(0, 8)}`, // Generate a display name from ID
        email: 'N/A', // Email not available from user_roles table
        roles: user.roles || [],
        created_at: user.created_at
      }));
    }
  });
  const users = usersData ?? [];

  const updateUserRoles = async ({ userId, roles }) => {
    // First, delete existing roles for this user
    const { error: deleteError } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId);

    if (deleteError) throw deleteError;

    // Then insert new roles
    if (roles.length > 0) {
      const { error: insertError } = await supabase
        .from('user_roles')
        .insert(
          roles.map(role => ({
            user_id: userId,
            role
          }))
        );

      if (insertError) throw insertError;
    }

    queryClient.invalidateQueries(['users']);
  };

  return {
    users,
    isLoading,
    error,
    updateUserRoles
  };
}