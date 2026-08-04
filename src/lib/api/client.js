import { supabase, handleSupabaseError } from '../supabase/client';
import { readStorage, writeStorage } from '../db/storage';

async function request(endpoint, options = {}) {
  try {
    // Check network connectivity first
    if (!navigator.onLine) {
      throw new Error('No internet connection. Please check your network and try again.');
    }

    // For study groups, use Supabase directly
    if (endpoint.startsWith('/studyGroups')) {
      const id = endpoint.split('/')[2]; // Get ID if present
      
      try {
        if (options.method === 'GET') {
          if (id) {
            // Wrap all Supabase operations in handleSupabaseError
            const group = await handleSupabaseError(
              supabase
                .from('study_groups')
                .select('*')
                .eq('id', id)
                .single()
            );

            if (!group) {
              throw new Error('Study group not found');
            }

            const members = await handleSupabaseError(
              supabase
                .from('study_group_members')
                .select('*')
                .eq('group_id', id)
            );

            const progress = await handleSupabaseError(
              supabase
                .from('lesson_progress')
                .select('*')
                .eq('group_id', id)
            );

            // Combine all data
            return {
              ...group,
              members: members || [],
              lesson_progress: progress?.reduce((acc, p) => {
                acc[p.lesson_id] = acc[p.lesson_id] || [];
                acc[p.lesson_id].push(p.member_id);
                return acc;
              }, {}) || {}
            };
          }

          // List all study groups
          return handleSupabaseError(
            supabase
              .from('study_groups')
              .select('*')
          );
        }

        if (options.method === 'POST') {
          if (endpoint === '/studyGroups/join') {
            const { groupId, name, phone } = JSON.parse(options.body);
            const member = await handleSupabaseError(
              supabase
                .from('study_group_members')
                .insert({ group_id: groupId, name, phone })
                .select()
                .single()
            );

            return member;
          }
          
          if (endpoint === '/studyGroups/complete') {
            const { groupId, lessonId, memberId } = JSON.parse(options.body);
            const progress = await handleSupabaseError(
              supabase
                .from('lesson_progress')
                .insert({ 
                  group_id: groupId, 
                  lesson_id: lessonId, 
                  member_id: memberId 
                })
                .select()
                .single()
            );

            return progress;
          }

          // Create new study group
          const group = await handleSupabaseError(
            supabase
              .from('study_groups')
              .insert(JSON.parse(options.body))
              .select()
              .single()
          );

          return group;
        }
      } catch (error) {
        console.error('Supabase error:', error);
        
        // Check for specific error conditions
        if (!navigator.onLine) {
          throw new Error('No internet connection. Please check your network and try again.');
        }
        if (error.code === 'PGRST116') {
          throw new Error('Study group not found');
        }
        if (error.code === 'PGRST301') {
          throw new Error('Database connection error. Please try again.');
        }
        
        // If it's a network error, provide a clear message
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
          throw new Error('Unable to connect to the database. Please check your internet connection and try again.');
        }
        
        throw new Error(error.message || 'Failed to process your request');
      }
    }

    // Fallback to local storage for other endpoints
    const data = readStorage();
    const [resource] = endpoint.split('?')[0].split('/').filter(Boolean);
    
    if (options.method === 'GET') {
      return data[resource] || [];
    }

    if (options.method === 'POST') {
      const newItem = {
        id: crypto.randomUUID(),
        ...JSON.parse(options.body),
        created_at: new Date().toISOString()
      };

      data[resource] = [...(data[resource] || []), newItem];
      await writeStorage(data);
      return newItem;
    }

    if (options.method === 'PUT') {
      const id = endpoint.split('/').pop();
      const updatedItem = JSON.parse(options.body);
      data[resource] = data[resource].map(item => 
        item.id === id ? { ...item, ...updatedItem } : item
      );
      await writeStorage(data);
      return data[resource].find(item => item.id === id);
    }

    if (options.method === 'DELETE') {
      const id = endpoint.split('/').pop();
      data[resource] = data[resource].filter(item => item.id !== id);
      await writeStorage(data);
      return true;
    }

    throw new Error('Invalid request method');
  } catch (error) {
    console.error('API request failed:', error);
    
    // Provide specific error messages for common issues
    if (!navigator.onLine) {
      throw new Error('No internet connection. Please check your network and try again.');
    }
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('Unable to connect to the server. Please check your internet connection and try again.');
    }
    
    throw new Error(error.message || 'Failed to connect to the server. Please try again.');
  }
}

export const api = {
  // Re-export all API functions...
  getData: () => readStorage(),
  saveData: async (data) => {
    await writeStorage(data);
    return true;
  },
  getStudyGroup: (id) => request(`/studyGroups/${id}`, { method: 'GET' }),
  joinStudyGroup: (data) => request('/studyGroups/join', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  markLessonCompleted: (data) => request('/studyGroups/complete', {
    method: 'POST', 
    body: JSON.stringify(data)
  })
};