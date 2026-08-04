import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../lib/auth/AuthContext';
import { useForm } from 'react-hook-form';
import { formatDateTime } from '../../utils/dateUtils';
import { LoginModal } from '../auth/LoginModal';
import { TrashIcon } from '@heroicons/react/24/outline';

export function LessonComments({ lessonId }) {
  const { user, isAuthenticated, hasRole } = useAuth();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const queryClient = useQueryClient();
  const isAdmin = hasRole('admin');

  // Fetch comments
  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['lessonComments', lessonId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lesson_comments')
        .select('*')
        .eq('lesson_id', lessonId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!lessonId
  });

  // Add comment mutation
  const addComment = useMutation({
    mutationFn: async (commentData) => {
      const { data, error } = await supabase
        .from('lesson_comments')
        .insert([commentData])
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['lessonComments', lessonId]);
      reset();
    }
  });

  // Delete comment mutation
  const deleteComment = useMutation({
    mutationFn: async (commentId) => {
      const { error } = await supabase
        .from('lesson_comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['lessonComments', lessonId]);
    }
  });

  const onSubmit = async (data) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    try {
      // Sanitize + fix invisible comment issue
      const sanitizedContent = data.content
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .trimStart(); // <<< IMPORTANT FIX

      if (!sanitizedContent.trim()) {
        return; // empêche l’envoi de commentaires vides
      }

      await addComment.mutateAsync({
        lesson_id: lessonId,
        user_id: user.id,
        user_email: user.email,
        user_name: user.name || user.email.split('@')[0],
        content: sanitizedContent
      });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDelete = async (commentId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
      try {
        await deleteComment.mutateAsync(commentId);
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  const canDeleteComment = (comment) => {
    return (
      isAuthenticated &&
      (isAdmin || (user && user.id === comment.user_id))
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="text-lg font-medium">Commentaires</h3>
      </div>

      <div className="p-4">
        
        {/* Comment form */}
        <form onSubmit={handleSubmit(onSubmit)} className="mb-6">
          <div className="mb-2">
            <textarea
              {...register('content', { 
                required: 'Veuillez entrer un commentaire',
                maxLength: {
                  value: 500,
                  message: 'Le commentaire ne doit pas dépasser 500 caractères'
                }
              })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={
                isAuthenticated
                  ? "Ajouter un commentaire..."
                  : "Connectez-vous pour commenter"
              }
              disabled={!isAuthenticated || addComment.isLoading}
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!isAuthenticated || addComment.isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {addComment.isLoading ? 'Envoi...' : 'Publier'}
            </button>
          </div>
        </form>

        {/* Comments list */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-4 text-gray-500">
              Chargement des commentaires...
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              Aucun commentaire pour le moment
            </div>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium text-gray-900">{comment.user_name}</div>
                    <div className="text-sm text-gray-500">
                      {formatDateTime(comment.created_at)}
                    </div>
                  </div>

                  {canDeleteComment(comment) && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-gray-400 hover:text-red-600"
                      title="Supprimer le commentaire"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* COMMENT DISPLAY FIX */}
                <div className="mt-2 text-gray-700 whitespace-pre-line">
                  <span>{comment.content}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </div>
  );
}
