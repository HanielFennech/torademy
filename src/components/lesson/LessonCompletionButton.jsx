import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid';
import { useUserProgress } from '../../hooks/useUserProgress';
import { useAuth } from '../../lib/auth/AuthContext';
import { supabase } from '../../lib/supabase/client';
import { ConfettiCelebration } from '../achievements/ConfettiCelebration';
import { AchievementModal } from '../achievements/AchievementModal';
import { LoginModal } from '../auth/LoginModal';
import { useUserActivity } from '../../hooks/useUserActivity';
import toast from 'react-hot-toast';

export function LessonCompletionButton({ lesson, bookName }) {
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const { markLessonCompleted, isMarkingCompleted, isLessonCompleted } = useUserProgress();
  const { logLessonComplete } = useUserActivity();

  const [showConfetti, setShowConfetti] = useState(false);
  const [newAchievement, setNewAchievement] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // member info from study_group_members
  const [memberName, setMemberName] = useState(null);
  const [memberUserId, setMemberUserId] = useState(null);
  const [isMemberLoading, setIsMemberLoading] = useState(false);

  const { fromStudyGroup, groupId, memberId } = location.state || {};
  const isCompleted = isLessonCompleted(lesson.id);

  // --- Charger member info si on vient d'un study group ---
  useEffect(() => {
    let mounted = true;
    const fetchMember = async () => {
      if (!fromStudyGroup || !memberId) {
        setMemberName(null);
        setMemberUserId(null);
        return;
      }

      setIsMemberLoading(true);
      try {
        const { data, error } = await supabase
          .from('study_group_members')
          .select('name, user_id')
          .eq('id', memberId)
          .single();

        if (!mounted) return;

        if (error) {
          console.error('Error fetching study_group member:', error);
          setMemberName(null);
          setMemberUserId(null);
        } else if (data) {
          setMemberName(data.name || null);
          setMemberUserId(data.user_id || null);
        } else {
          setMemberName(null);
          setMemberUserId(null);
        }
      } catch (e) {
        console.error('Exception fetching member:', e);
        if (mounted) {
          setMemberName(null);
          setMemberUserId(null);
        }
      } finally {
        if (mounted) setIsMemberLoading(false);
      }
    };

    fetchMember();
    return () => {
      mounted = false;
    };
  }, [fromStudyGroup, memberId]);

  // utilitaire de comparaison des noms (trim + lowercase)
  const normalize = (s) => (typeof s === 'string' ? s.trim().toLowerCase() : '');

  // Fonction qui marque la leçon (même logique que précédemment)
  const handleMarkCompleted = async () => {
    setShowConfirmDialog(false);

    try {
      // marque dans user_lesson_progress
      await markLessonCompleted(lesson.id);

      // Log lesson completion activity
      logLessonComplete(lesson.id, {
        bookId: lesson.book_id,
        fromStudyGroup: !!fromStudyGroup,
        groupId: groupId || null,
      });

      // Si depuis study group → mettre à jour lesson_progress
      if (fromStudyGroup && groupId && memberId) {
        const { error } = await supabase
          .from('lesson_progress')
          .update({ completed_at: new Date().toISOString() })
          .eq('group_id', groupId)
          .eq('lesson_id', lesson.id)
          .eq('member_id', memberId);

        if (error) {
          console.error('Error updating lesson_progress:', error);
        } else {
          // Invalidate les queries liées
          queryClient.invalidateQueries(['studyGroup', groupId]);
          queryClient.invalidateQueries(['userStudyGroupLessons']);
          queryClient.invalidateQueries({ queryKey: ['myInProgressLessons'] });
        }
      }

      // achievements (même logique)
      setTimeout(async () => {
        try {
          const { data: achievements } = await supabase
            .from('user_achievements')
            .select(`*, achievement_data`)
            .eq('user_id', user?.id)
            .eq('achievement_type', 'book_completed')
            .gte('earned_at', new Date(Date.now() - 5000).toISOString())
            .order('earned_at', { ascending: false })
            .limit(1);

          if (achievements && achievements.length > 0) {
            const achievement = achievements[0];
            const bookId = achievement.achievement_data?.book_id;
            let achievementBookName = bookName;
            if (bookId) {
              const { data: book } = await supabase
                .from('books')
                .select('name')
                .eq('id', bookId)
                .single();
              if (book) achievementBookName = book.name;
            }
            setNewAchievement(achievement);
            setShowConfetti(true);
            toast.success(`🎉 Félicitations ! Vous avez terminé le livre "${achievementBookName}" !`);
          } else {
            toast.success('✅ Cours terminé !');
          }
        } catch (err) {
          console.error('Error checking achievements:', err);
          toast.success('✅ Cours terminé !');
        }
      }, 1000);
    } catch (error) {
      console.error('Error marking lesson as completed:', error);
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  // Handler click principal (gère tous les cas)
  const handleMarkCompletedClick = async () => {
    // --- CAS: depuis Study Group ---
    if (fromStudyGroup) {
      // non connecté → on ouvre le popup (pas de login)
      if (!isAuthenticated) {
        // s'assurer que memberName est chargé pour l'affichage
        if (memberName === null && !isMemberLoading) {
          // forcer fetch si jamais manquant
          try {
            setIsMemberLoading(true);
            const { data, error } = await supabase
              .from('study_group_members')
              .select('name, user_id')
              .eq('id', memberId)
              .single();
            if (!error && data) {
              setMemberName(data.name || null);
              setMemberUserId(data.user_id || null);
            }
          } catch (e) {
            console.error('fetch member on demand:', e);
          } finally {
            setIsMemberLoading(false);
          }
        }

        setShowConfirmDialog(true);
        return;
      }

      // connecté → vérifier si c'est bien le membre
      // priorité : memberUserId (si renseigné)
      if (memberUserId && user?.id && memberUserId === user.id) {
        // c'est son cours → directe
        await handleMarkCompleted();
        return;
      }

      // sinon comparer le nom (tolérance casse + trim)
      const normalizedMember = normalize(memberName);
      const normalizedUserName = normalize(user?.name);
      const normalizedUserEmail = normalize(user?.email);

      if (normalizedMember && (normalizedMember === normalizedUserName || normalizedMember === normalizedUserEmail)) {
        // correspondance par nom → directe
        await handleMarkCompleted();
        return;
      }

      // pas de correspondance → popup avec le nom affiché
      // si memberName pas chargé encore, on essaye de fetch synchronously above; sinon affiche popup (memberName peut être null -> on affichera "...")
      setShowConfirmDialog(true);
      return;
    }

    // --- CAS: hors Study Group ---
    // le bouton n'est pas affiché à ce stade si non connecté, donc ici on est connecté
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    // si déjà terminé
    if (isCompleted) {
      toast.success('Ce cours est déjà terminé !');
      return;
    }

    // action sur historique personnel
    await handleMarkCompleted();
  };

  // Si non connecté ET hors groupe => ne rien afficher
  if (!fromStudyGroup && !isAuthenticated) return null;

  // --- Bouton pour historique personnel (hors study group) ---
  if (!fromStudyGroup && isAuthenticated) {
    return (
      <>
        <button
          onClick={handleMarkCompletedClick}
          disabled={isMarkingCompleted}
          className={`inline-flex items-center px-3 sm:px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-sm ${
            isCompleted
              ? 'text-green-700 bg-green-50 border-2 border-green-300 cursor-default'
              : 'text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 border border-transparent shadow-md hover:shadow-lg'
          }`}
          title={isCompleted ? 'Cours terminé' : 'Marquer ce cours comme terminé'}
        >
          {isCompleted ? (
            <>
              <CheckCircleSolidIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
              <span className="text-xs sm:text-sm font-semibold">Terminé</span>
            </>
          ) : (
            <>
              <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
              <span className="text-xs sm:text-sm">{isMarkingCompleted ? 'Enregistrement...' : "J'ai terminé"}</span>
            </>
          )}
        </button>

        <ConfettiCelebration isActive={showConfetti} onComplete={() => setShowConfetti(false)} />

        <AchievementModal
          achievement={newAchievement}
          isOpen={!!newAchievement}
          onClose={() => setNewAchievement(null)}
          bookName={newAchievement?.achievement_data?.book_name || bookName}
        />
      </>
    );
  }

  // --- Bouton pour study group ---
  return (
    <>
      <button
        onClick={handleMarkCompletedClick}
        disabled={isMarkingCompleted || isMemberLoading}
        className={`inline-flex items-center px-2 sm:px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-sm ${
          isCompleted
            ? 'text-green-700 bg-green-100 border border-green-300 hover:bg-green-200'
            : 'text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 border border-transparent shadow-md hover:shadow-lg'
        }`}
        title={isCompleted ? 'Terminé pour le groupe' : 'Marquer comme terminé pour le groupe'}
      >
        {isCompleted ? (
          <>
            <CheckCircleSolidIcon className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
            <span className="hidden sm:inline">Terminé (groupe)</span>
          </>
        ) : (
          <>
            <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
            <span className="hidden sm:inline">{isMarkingCompleted ? 'Enregistrement...' : 'Terminer (groupe)'}</span>
          </>
        )}
      </button>

      <ConfettiCelebration isActive={showConfetti} onComplete={() => setShowConfetti(false)} />

      <AchievementModal
        achievement={newAchievement}
        isOpen={!!newAchievement}
        onClose={() => setNewAchievement(null)}
        bookName={newAchievement?.achievement_data?.book_name || bookName}
      />

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} onSuccess={() => { setShowLoginModal(false); handleMarkCompleted(); }} />

      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Confirmation requise</h3>
            <p className="text-gray-700 mb-6">
              Ce cours est actuellement étudié par <strong>{memberName ?? '…'}</strong>. Voulez-vous vraiment le marquer comme terminé ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={() => { handleMarkCompleted(); }}
                disabled={isMarkingCompleted}
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400"
              >
                {isMarkingCompleted ? 'Enregistrement...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
