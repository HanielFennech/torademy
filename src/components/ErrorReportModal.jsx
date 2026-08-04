import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { XMarkIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../lib/auth/AuthContext';
import { supabase } from '../lib/supabase/client';
import { LoginModal } from './auth/LoginModal';
import toast from 'react-hot-toast';

export function ErrorReportModal({ isOpen, onClose, context = {} }) {
  const { user, isAuthenticated } = useAuth();
  const [description, setDescription] = useState('');
  const [errorType, setErrorType] = useState('bug');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    
    if (!description.trim()) {
      toast.error('Veuillez décrire le problème');
      return;
    }
    
    // Sanitize input to prevent XSS
    const sanitizedDescription = description
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/\//g, '&#x2F;');
    
    // Sanitize context to prevent JSON injection
    const sanitizedContext = {};
    for (const [key, value] of Object.entries(context)) {
      if (typeof value === 'string') {
        sanitizedContext[key] = value
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      } else {
        sanitizedContext[key] = value;
      }
    }
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('error_reports')
        .insert([{
          user_id: user?.id,
          user_email: user?.email,
          error_type: errorType,
          description: sanitizedDescription,
          context: JSON.stringify(sanitizedContext),
          status: 'new',
          created_at: new Date().toISOString()
        }]);
      
      if (error) throw error;
      
      toast.success('Rapport envoyé avec succès');
      setDescription('');
      setErrorType('bug');
      onClose();
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Erreur lors de l\'envoi du rapport');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
  };

  return (
    <>
      <Dialog open={isOpen} onClose={onClose} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="mx-auto max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center">
                <ExclamationCircleIcon className="h-6 w-6 text-red-500 mr-2" />
                <Dialog.Title className="text-lg font-medium text-gray-900">
                  Signaler un problème
                </Dialog.Title>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            {!isAuthenticated ? (
              <div className="p-6">
                <p className="text-center text-gray-600 mb-4">
                  Vous devez être connecté pour signaler un problème.
                </p>
                <div className="flex justify-center">
                  <button
                    onClick={() => setShowLoginModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Se connecter
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type de problème
                  </label>
                  <select
                    value={errorType}
                    onChange={(e) => setErrorType(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="bug">Bug technique</option>
                    <option value="content">Erreur de contenu</option>
                    <option value="suggestion">Suggestion d'amélioration</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Décrivez le problème rencontré..."
                    required
                    maxLength={2000}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    {2000 - description.length} caractères restants
                  </p>
                </div>
                
                <div className="text-sm text-gray-500 mb-4">
                  <p>Votre email ({user.email}) sera inclus dans le rapport.</p>
                </div>
                
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !description.trim()}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Envoi...' : 'Envoyer le rapport'}
                  </button>
                </div>
              </form>
            )}
          </Dialog.Panel>
        </div>
      </Dialog>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={handleLoginSuccess}
      />
    </>
  );
}