import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useJoinStudyGroup } from '../../hooks/useJoinStudyGroup';
import { useMarkLessonCompleted } from '../../hooks/useMarkLessonCompleted';
import { useReassignLesson } from '../../hooks/useReassignLesson';
import { useAuth } from '../../lib/auth/AuthContext';
import { formatDateTime } from '../../utils/dateUtils';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { MemberAutocomplete } from './MemberAutocomplete';
import { supabase } from '../../lib/supabase/client';

export function LessonClaimItem({ lesson, group, groupId, selected = false, onToggleSelect, bulkMode = false }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showReassignForm, setShowReassignForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [reassignName, setReassignName] = useState('');
  const [reassignPhone, setReassignPhone] = useState('');
  const [reassignUserId, setReassignUserId] = useState(null);
  const [error, setError] = useState(null);

  // Use group.id (UUID) for database operations, not groupId (which can be a slug)
  const actualGroupId = group?.id || groupId;
  const { joinGroup, isJoining } = useJoinStudyGroup(actualGroupId);
  const { markCompleted, isMarking } = useMarkLessonCompleted(actualGroupId);
  const { reassignLesson, isReassigning } = useReassignLesson(actualGroupId);

  // Progression de la leçon
  const lessonProgress = group.lesson_progress?.[lesson.id] || [];

  const hasClaims = lessonProgress.length > 0;
  const isCompleted = lessonProgress.some(p => p.completed_at);
  const currentMember = lessonProgress.find(p => !p.completed_at);

  // Vérifier si l'utilisateur connecté a déjà ce cours
  const userHasCourse = isAuthenticated && lessonProgress.some(p =>
    p.name === user?.name
  );

  // Vérifier si l'utilisateur connecté est celui qui a claim le cours
  const isCurrentUserMember = isAuthenticated && currentMember &&
    currentMember.name === user?.name;

  // Vérifier si l'utilisateur est l'admin du groupe (par email)
  const isAdmin = isAuthenticated && user?.email === group?.owner_email;

  const handleQuickClaim = async () => {
    if (!isAuthenticated) {
      setShowClaimForm(true);
      return;
    }

    try {
      setError(null);
      await joinGroup({
        name: user.name,
        phone: '',
        lessonId: lesson.id
      });
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    }
  };

  const handleClaim = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const phone = formData.get('phone');

    if (!name || name.trim().length === 0) return setError("Veuillez entrer un nom valide");
    if (name.length > 50) return setError("Le nom ne doit pas dépasser 50 caractères");
    if (phone && phone.length > 20) return setError("Le numéro de téléphone est trop long");

    const namePattern = /^[a-zA-Z0-9À-ÿ\s\-'.@_]+$/;
    const phonePattern = /^[0-9+\-\s()]*$/;
    if (!namePattern.test(name)) return setError("Le nom contient des caractères non autorisés");
    if (phone && !phonePattern.test(phone)) return setError("Le téléphone contient des caractères non autorisés");

    try {
      setError(null);
      await joinGroup({ 
        name: name.trim(), 
        phone: phone ? phone.trim() : '', 
        lessonId: lesson.id 
      });
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    }
  };

  const handleMarkCompletedClick = () => {
    // Si l'utilisateur connecté est le membre qui a claim le cours, pas besoin de confirmation
    if (isCurrentUserMember) {
      handleMarkCompleted();
    } else {
      // Sinon, afficher le dialogue de confirmation
      setShowConfirmDialog(true);
    }
  };

  const handleMarkCompleted = async () => {
  setShowConfirmDialog(false);
  try {
    await markCompleted(lesson.id);

    // ⛔ NE PAS REDIRIGER si groupId existe (donc dans un Study Group)
    if (!groupId) {
      navigate(`/lesson/${lesson.slug || lesson.id}`, {
        state: {
          fromStudyGroup: true,
          groupId: actualGroupId,  // Use the UUID for database operations
          memberId: currentMember?.member_id,
          isCompleted: true,
        },
      });
    }

  } catch (err) {
    setError(err.message || "Une erreur est survenue");
  }
};


  const handleViewLesson = () => {
    navigate(`/lesson/${lesson.slug || lesson.id}`, {
      state: {
        fromStudyGroup: true,
        groupId: actualGroupId,  // Use the UUID for database operations
        memberId: currentMember?.member_id,
        isCompleted,
      },
    });
  };

  const handleReassign = async (e) => {
    e.preventDefault();

    if (!reassignName || reassignName.trim().length === 0) return setError("Veuillez entrer un nom valide");
    if (reassignName.length > 50) return setError("Le nom ne doit pas dépasser 50 caractères");
    if (reassignPhone && reassignPhone.length > 20) return setError("Le numéro de téléphone est trop long");

    const namePattern = /^[a-zA-Z0-9À-ÿ\s\-'.@_]+$/;
    const phonePattern = /^[0-9+\-\s()]*$/;
    if (!namePattern.test(reassignName)) return setError("Le nom contient des caractères non autorisés");
    if (reassignPhone && !phonePattern.test(reassignPhone)) return setError("Le téléphone contient des caractères non autorisés");

    try {
      setError(null);
      await reassignLesson({
        name: reassignName.trim(),
        phone: reassignPhone ? reassignPhone.trim() : '',
        lessonId: lesson.id,
        userId: reassignUserId
      });
      setShowReassignForm(false);
      setReassignName('');
      setReassignPhone('');
      setReassignUserId(null);
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    }
  };

  const handleMemberSelect = (member) => {
    setReassignName(member.name);
    setReassignPhone(member.phone || '');
    setReassignUserId(member.isRegisteredUser ? member.id : null);
  };

  const handleDeleteAssignment = async () => {
    try {
      setError(null);
      const { error: deleteError } = await supabase
        .from('lesson_progress')
        .delete()
        .eq('group_id', actualGroupId)
        .eq('lesson_id', lesson.id)
        .is('completed_at', null);

      if (deleteError) throw deleteError;

      setShowDeleteConfirm(false);
      queryClient.invalidateQueries(['studyGroup', actualGroupId]);
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className={`bg-white border rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-200 ${bulkMode && selected ? 'border-blue-400 ring-2 ring-blue-200' : 'border-gray-200/50'}`}>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        {bulkMode && (
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => onToggleSelect?.(lesson.id, e.target.checked)}
            className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3
            className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors text-base sm:text-lg"
            onClick={handleViewLesson}
          >
            {lesson.name}
          </h3>
          {lesson.description && (
            <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{lesson.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-shrink-0">
          {!userHasCourse && !hasClaims && !showClaimForm && (
            <button
              onClick={handleQuickClaim}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg transition-all"
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
              {isAuthenticated ? 'Je prends ce cours' : 'Je prends ce cours'}
            </button>
          )}

          {!showClaimForm && !isAuthenticated && !hasClaims && (
            <button
              onClick={() => setShowClaimForm(true)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 shadow-sm transition-all"
            >
              Invité
            </button>
          )}

          {(currentMember || userHasCourse) && !isCompleted && (
            <button
              onClick={handleMarkCompletedClick}
              disabled={isMarking}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-600 to-green-700 rounded-lg hover:from-green-700 hover:to-green-800 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Marquer comme terminé pour le groupe"
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              {isMarking ? 'Enregistrement...' : 'Marquer comme terminé'}
            </button>
          )}

          {isCompleted && (
            <span className="inline-flex items-center px-3 py-1.5 text-sm font-semibold text-green-700 bg-green-100 rounded-lg border border-green-200">
              <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Terminé
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}

      {showClaimForm && (
        <form onSubmit={handleClaim} className="mt-4 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
            <p className="text-sm text-blue-800">
              💡 <strong>Conseil :</strong> Connectez-vous pour rejoindre automatiquement sans saisir vos informations !
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Votre nom
            </label>
            <input
              type="text"
              name="name"
              required
              maxLength={50}
              pattern="[a-zA-Z0-9À-ÿ\u0590-\u05FF\s\-'.@_]*"
              title="Lettres (latin ou hébreu), chiffres, espaces, tirets, apostrophes, points, @ et _ uniquement"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">50 caractères maximum</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Téléphone (optionnel)
            </label>
            <input
              type="tel"
              name="phone"
              maxLength={20}
              pattern="[0-9+\-\s()]*"
              title="Chiffres, +, -, espaces et parenthèses uniquement"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">20 caractères maximum</p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowClaimForm(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isJoining}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              Confirmer
            </button>
          </div>
        </form>
      )}

      {lessonProgress.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200/50 space-y-2">
          {lessonProgress.map((progress, index) => (
            <div key={index} className="text-sm flex items-center justify-between bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2">
                {progress.completed_at ? (
                  <>
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-green-700">Terminé par {progress.name}</p>
                      <p className="text-xs text-green-600">{formatDateTime(progress.completed_at)}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-blue-700">En cours par {progress.name}</p>
                      <p className="text-xs text-blue-600">Étudie actuellement</p>
                    </div>
                  </>
                )}
              </div>
              {isAdmin && !progress.completed_at && (
                <div className="flex gap-1">
                  <button
                    onClick={() => setShowReassignForm(true)}
                    className="p-1 text-blue-600 hover:text-blue-800"
                    title="Réaffecter ce cours"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-1 text-red-600 hover:text-red-800"
                    title="Supprimer l'affectation"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showReassignForm && isAdmin && (
        <form onSubmit={handleReassign} className="mt-4 space-y-4 border-t pt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-800">
              👤 <strong>Réaffecter ce cours :</strong> Commencez à taper le nom d'un membre existant ou saisissez un nouveau nom.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom de la personne
            </label>
            <MemberAutocomplete
              members={group.members || []}
              value={reassignName}
              onChange={setReassignName}
              onSelect={handleMemberSelect}
              placeholder="Commencez à taper un nom..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Les suggestions apparaîtront dès la première lettre
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Téléphone (optionnel)
            </label>
            <input
              type="tel"
              value={reassignPhone}
              onChange={(e) => setReassignPhone(e.target.value)}
              maxLength={20}
              pattern="[0-9+\-\s()]*"
              title="Chiffres, +, -, espaces et parenthèses uniquement"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">20 caractères maximum</p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowReassignForm(false);
                setReassignName('');
                setReassignPhone('');
                setReassignUserId(null);
                setError(null);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isReassigning}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isReassigning ? 'Réaffectation...' : 'Réaffecter'}
            </button>
          </div>
        </form>
      )}

      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Confirmation requise</h3>
            <p className="text-gray-700 mb-6">
              {currentMember ? (
                <>Ce cours est actuellement étudié par <strong>{currentMember.name}</strong>. Voulez-vous vraiment le marquer comme terminé ?</>
              ) : (
                <>Voulez-vous vraiment marquer ce cours comme terminé ?</>
              )}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleMarkCompleted}
                disabled={isMarking}
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400"
              >
                {isMarking ? 'Enregistrement...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Supprimer l'affectation</h3>
            <p className="text-gray-700 mb-6">
              {currentMember ? (
                <>Voulez-vous vraiment supprimer l'affectation de <strong>{currentMember.name}</strong> pour ce cours ? Le cours redeviendra disponible.</>
              ) : (
                <>Voulez-vous vraiment supprimer cette affectation ?</>
              )}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteAssignment}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}