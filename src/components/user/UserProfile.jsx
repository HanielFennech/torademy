import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../lib/auth/AuthContext';
import { useUserProgress } from '../../hooks/useUserProgress';
import { supabase, handleSupabaseError } from '../../lib/supabase/client';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  UserIcon, 
  EnvelopeIcon, 
  KeyIcon, 
  CheckCircleIcon,
  ExclamationCircleIcon,
  BookOpenIcon,
  TrophyIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function UserProfile() {
  // ---------- hooks / state (order stable) ----------
  const { user, logout } = useAuth();
  const { completedLessons = [], achievements = [] } = useUserProgress();
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const navigate = useNavigate();

  const [booksCache, setBooksCache] = useState({});
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [processedActivity, setProcessedActivity] = useState([]);

  const password = watch('newPassword', '');

  // ---------- helper: get book name with local cache ----------
  // useCallback to avoid recreating on every render; depends on booksCache
  const getBookName = useCallback(async (bookId) => {
    if (!bookId) return 'Livre inconnu';

    // Cache hit
    if (booksCache[bookId]) return booksCache[bookId];

    try {
      // handleSupabaseError is assumed to return the record (or throw)
      const book = await handleSupabaseError(
        supabase
          .from('books')
          .select('name')
          .eq('id', bookId)
          .single()
      );

      // Depending on how handleSupabaseError works, `book` might be an object or data
      // We attempt to read .name, otherwise fallback.
      const bookName = (book && book.name) || (book && book.data && book.data.name) || 'Livre inconnu';

      // update cache
      setBooksCache(prev => ({ ...prev, [bookId]: bookName }));

      return bookName;
    } catch (error) {
      console.error('Error fetching book name:', error);
      return 'Livre inconnu';
    }
  }, [booksCache]);

  // ---------- build recent activity asynchronously (no async useMemo) ----------
  useEffect(() => {
    let mounted = true;

    const loadActivity = async () => {
      const activities = [];

      // 1) Lessons recently completed (limit 5)
      if (Array.isArray(completedLessons) && completedLessons.length > 0) {
        completedLessons.slice(0, 5).forEach(lesson => {
          activities.push({
            type: 'lesson_completed',
            description: `Leçon terminée : ${lesson.lesson?.name || 'Leçon inconnue'}`,
            book: lesson.lesson?.book?.name || 'Livre inconnu',
            date: lesson.completed_at || lesson.completedAt || null
          });
        });
      }

      // 2) Recent achievements (limit 3) — may need async for book name resolution
      if (Array.isArray(achievements) && achievements.length > 0) {
        for (const achievement of achievements.slice(0, 3)) {
          let achievementText = 'Réussite débloquée';
          let bookName = null;

          if (achievement.achievement_type === 'book_completed') {
            // Prefer the name from achievement_data if present
            bookName = achievement.achievement_data?.book_name;

            // Otherwise, try to resolve book_id
            if (!bookName && achievement.achievement_data?.book_id) {
              try {
                bookName = await getBookName(achievement.achievement_data.book_id);
              } catch (err) {
                bookName = null;
              }
            }

            bookName = bookName || 'Livre inconnu';
            achievementText = `Livre terminé : ${bookName}`;
          } else if (achievement.achievement_type === 'first_lesson') {
            achievementText = 'Premier cours terminé';
          } else if (achievement.achievement_data?.name) {
            // fallback: some achievements might include a name
            achievementText = achievement.achievement_data.name;
          }

          activities.push({
            type: 'achievement',
            description: achievementText,
            book: null,
            date: achievement.earned_at || achievement.created_at || null
          });
        }
      }

      // 3) Sort by date desc and limit to 10
      const sorted = activities
        .filter(a => a.date) // keep items with a date first (optional)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .concat(activities.filter(a => !a.date)) // append undated items if any
        .slice(0, 10);

      if (mounted) {
        setProcessedActivity(sorted);
      }
    };

    loadActivity();

    return () => {
      mounted = false;
    };
  }, [completedLessons, achievements, getBookName]);

  // ---------- get icon for activity ----------
  const getActivityIcon = useCallback((type) => {
    switch (type) {
      case 'lesson_completed':
        return <BookOpenIcon className="h-5 w-5 text-green-600" />;
      case 'achievement':
        return <TrophyIcon className="h-5 w-5 text-yellow-600" />;
      default:
        return <CheckCircleIcon className="h-5 w-5 text-blue-600" />;
    }
  }, []);

  // ---------- password strength meter ----------
  useEffect(() => {
    if (!password) {
      setPasswordStrength(0);
      return;
    }

    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;

    setPasswordStrength(strength);
  }, [password]);

  const onSubmitPassword = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (passwordStrength < 100) {
      toast.error('Le mot de passe ne respecte pas tous les critères');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.newPassword
      });

      if (error) throw error;

      toast.success('Mot de passe mis à jour avec succès');
      setShowPasswordForm(false);
    } catch (error) {
      console.error('Error updating password:', error);
      toast.error('Erreur lors de la mise à jour du mot de passe');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      try {
        await logout();
        toast.success('Déconnexion réussie');
      } catch (error) {
        toast.error('Erreur lors de la déconnexion');
      }
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 50) return 'bg-red-500';
    if (passwordStrength < 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 50) return 'Faible';
    if (passwordStrength < 75) return 'Moyen';
    return 'Fort';
  };

  if (!user) return null;

  // ---------- render ----------
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <UserIcon className="h-6 w-6 mr-2" />
          Mon profil
        </h2>
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
        >
          Se déconnecter
        </button>
      </div>

      <div className="space-y-6">
        {/* Informations utilisateur */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <UserIcon className="h-8 w-8 text-gray-600" />
              <div>
                <p className="text-sm text-gray-500">Nom</p>
                <p className="font-medium text-gray-900">{user.name || 'Non défini'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <EnvelopeIcon className="h-8 w-8 text-gray-600" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Rôles</p>
                <div className="flex gap-2">
                  {user.roles?.map(role => (
                    <span
                      key={role}
                      className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
                    >
                      {role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="w-full flex items-center gap-3 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <KeyIcon className="h-8 w-8 text-blue-600" />
              <div className="text-left">
                <p className="font-medium text-blue-900">Changer le mot de passe</p>
                <p className="text-sm text-blue-700">Mettre à jour votre mot de passe</p>
              </div>
            </motion.button>

            {/* Formulaire de changement de mot de passe */}
            {showPasswordForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="border border-gray-200 rounded-lg p-4"
              >
                <form onSubmit={handleSubmit(onSubmitPassword)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nouveau mot de passe
                    </label>
                    <input
                      type="password"
                      {...register('newPassword', {
                        required: 'Mot de passe requis',
                        minLength: {
                          value: 8,
                          message: 'Au moins 8 caractères'
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {password && (
                      <div className="mt-2">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                              style={{ width: `${passwordStrength}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-600">
                            {getPasswordStrengthText()}
                          </span>
                        </div>
                        <div className="text-xs space-y-1">
                          <div className={`flex items-center ${password.length >= 8 ? 'text-green-600' : 'text-gray-400'}`}>
                            {password.length >= 8 ? '✓' : '○'} Au moins 8 caractères
                          </div>
                          <div className={`flex items-center ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                            {/[A-Z]/.test(password) ? '✓' : '○'} Une majuscule
                          </div>
                          <div className={`flex items-center ${/[a-z]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                            {/[a-z]/.test(password) ? '✓' : '○'} Une minuscule
                          </div>
                          <div className={`flex items-center ${/[0-9]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                            {/[0-9]/.test(password) ? '✓' : '○'} Un chiffre
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confirmer le mot de passe
                    </label>
                    <input
                      type="password"
                      {...register('confirmPassword', {
                        required: 'Confirmation requise'
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={isUpdatingPassword || passwordStrength < 100}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                    >
                      {isUpdatingPassword ? 'Mise à jour...' : 'Mettre à jour'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(false)}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </div>
        </div>

        {/* Activité récente */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Activité récente</h3>
          {processedActivity?.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {processedActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                  {getActivityIcon(activity.type)}
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    {activity.book && (
                      <p className="text-xs text-gray-500">{activity.book}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    {activity.date ? format(new Date(activity.date), 'dd/MM', { locale: fr }) : ''}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <ExclamationCircleIcon className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Aucune activité récente</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
