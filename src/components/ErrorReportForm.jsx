import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';
import toast from 'react-hot-toast';

export function ErrorReportForm({ onClose, lessonId = null }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  
  // Redirect if not authenticated
  if (!user) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Connexion requise</h2>
        <p className="text-gray-600 mb-6">
          Vous devez être connecté pour signaler un problème.
        </p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }
  
  const errorTypes = [
    { value: 'audio', label: 'Problème audio' },
    { value: 'text', label: 'Erreur dans le texte' },
    { value: 'pdf', label: 'Problème avec le PDF' },
    { value: 'ui', label: 'Problème d\'interface' },
    { value: 'other', label: 'Autre problème' }
  ];

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      
      // Sanitize inputs to prevent XSS
      const sanitizedDescription = data.description
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .trim();
      
      // Create context object with relevant information
      const context = {
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        lessonId: lessonId
      };
      
      // Submit to database
      const { error } = await supabase
        .from('error_reports')
        .insert({
          user_id: user.id,
          user_email: user.email,
          error_type: data.errorType,
          description: sanitizedDescription,
          context: context,
          status: 'new'
        });
      
      if (error) throw error;
      
      toast.success('Rapport d\'erreur envoyé avec succès');
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Erreur lors de l\'envoi du rapport');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Signaler un problème</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Votre email
          </label>
          <input
            type="email"
            {...register('email', { 
              required: 'Email requis',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Adresse email invalide'
              }
            })}
            defaultValue={user.email}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type de problème
          </label>
          <select
            {...register('errorType', { required: 'Veuillez sélectionner un type de problème' })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sélectionnez un type</option>
            {errorTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.errorType && (
            <p className="mt-1 text-sm text-red-600">{errors.errorType.message}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description du problème
          </label>
          <textarea
            {...register('description', { 
              required: 'Description requise',
              maxLength: {
                value: 1000,
                message: 'La description ne doit pas dépasser 1000 caractères'
              }
            })}
            rows={5}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Décrivez le problème rencontré en détail..."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Maximum 1000 caractères. Veuillez décrire le problème de manière précise.
          </p>
        </div>
        
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isSubmitting ? 'Envoi en cours...' : 'Envoyer'}
          </button>
        </div>
      </form>
    </div>
  );
}