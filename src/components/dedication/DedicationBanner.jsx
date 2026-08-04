import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, Users, Clock, Share2 } from 'lucide-react';
import { useRecordDedicationSpark } from '../../hooks/useLessonDedication';
import { supabase } from '../../lib/supabase/client';
import toast from 'react-hot-toast';

const DEDICATION_TYPE_ICONS = {
  'Refoua': '💊',
  'Leilouy Nichmat': '🕯️',
  'Hatslaha': '🌟',
  'Mariage': '💍',
  'Naissance': '👶',
  'Autre': '✨'
};

const DEDICATION_TYPE_LABELS = {
  'Refoua': 'Guérison complète de',
  'Leilouy Nichmat': 'Élévation de l\'âme de',
  'Hatslaha': 'Réussite de',
  'Mariage': 'Mariage de',
  'Naissance': 'Naissance de',
  'Autre': 'Dédicace pour'
};

export function DedicationBanner({ dedication, lessonId, lessonName }) {
  const [sparks, setSparks] = useState([]);
  const [hasUserSparked, setHasUserSparked] = useState(false);
  const [userId, setUserId] = useState(null);
  const [localDedication, setLocalDedication] = useState(dedication);
  const { recordSpark, loading } = useRecordDedicationSpark();

  useEffect(() => {
    setLocalDedication(dedication);
  }, [dedication]);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
    };
    getUser();
  }, []);

  const formatTimeRemaining = (interval) => {
    if (!interval) return '';

    const match = interval.match(/(\d+):(\d+):(\d+)/);
    if (!match) return '';

    const hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const handleSparkClick = async (e) => {
    if (loading || hasUserSparked) return;

    // Create spark animation at click position
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newSpark = {
      id: Date.now(),
      x,
      y,
    };

    setSparks(prev => [...prev, newSpark]);

    // Remove spark after animation
    setTimeout(() => {
      setSparks(prev => prev.filter(s => s.id !== newSpark.id));
    }, 1000);

    // Record the spark
    const success = await recordSpark(localDedication.id, userId);

    if (success) {
      setHasUserSparked(true);

      // Update local dedication state immediately
      setLocalDedication(prev => {
        const newTotalSparks = prev.total_sparks + 1;
        const shouldReachGoal = prev.goal && newTotalSparks >= prev.goal && !prev.goal_reached_at;

        return {
          ...prev,
          total_sparks: newTotalSparks,
          goal_reached_at: shouldReachGoal ? new Date().toISOString() : prev.goal_reached_at
        };
      });

      toast.success('✨ Vous participez au mérite de cette dédicace !', {
        icon: '🙏',
        duration: 3000,
      });
    } else {
      toast('Vous participez déjà à cette dédicace', {
        icon: '💫',
      });
    }
  };

  const handleShare = () => {
    const text = `J'ai dédié ce cours pour ${DEDICATION_TYPE_LABELS[localDedication.dedication_type].toLowerCase()} ${localDedication.recipient_name}. Venez l'étudier pour faire monter son mérite :\n\nhttps://torademy.com/lesson/${lessonId}`;

    if (navigator.share) {
      navigator.share({
        title: `Dédicace - ${lessonName}`,
        text: text,
        url: `https://torademy.com/lesson/${lessonId}`,
      }).catch(() => {});
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(text);
      toast.success('Lien copié !');
    }
  };

  if (!localDedication) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-4"
    >
      <div className="relative bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-2 border-amber-400/50 dark:border-amber-600/50 rounded-lg p-3 sm:p-4 shadow-lg overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(251,191,36,0.15),transparent_50%)]" />

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-2 sm:gap-4 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl sm:text-2xl">{DEDICATION_TYPE_ICONS[localDedication.dedication_type]}</span>
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-100">
                  Ce cours est dédié
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">
                Par <span className="font-semibold">{localDedication.user_name}</span>
              </p>

              <p className="text-sm sm:text-base text-gray-800 dark:text-gray-200 font-medium">
                {DEDICATION_TYPE_LABELS[localDedication.dedication_type]} <span className="font-bold break-words">{localDedication.recipient_name}</span>
              </p>

              {localDedication.custom_message && (
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 italic mt-2 line-clamp-2">
                  "{localDedication.custom_message}"
                </p>
              )}
            </div>

            <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
              <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>{formatTimeRemaining(localDedication.time_remaining)}</span>
            </div>
          </div>

          {/* Goal Progress Bar */}
          {localDedication.goal && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">
                  Objectif: {localDedication.total_sparks}/{localDedication.goal} participations
                </span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {Math.round((localDedication.total_sparks / localDedication.goal) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((localDedication.total_sparks / localDedication.goal) * 100, 100)}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    localDedication.total_sparks >= localDedication.goal
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500'
                  }`}
                />
              </div>
              {localDedication.goal_reached_at && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                  <span>🎉</span> Objectif atteint !
                </p>
              )}
            </div>
          )}

          {/* Stats and Actions */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{localDedication.total_views}</span>
              </div>
              {!localDedication.goal && (
                <div className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-amber-500" />
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    {localDedication.total_sparks}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-1.5 sm:gap-2">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                title="Partager"
              >
                <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium hidden sm:inline">Partager</span>
              </button>

              <div className="relative">
                <motion.button
                  onClick={handleSparkClick}
                  disabled={loading || hasUserSparked}
                  whileHover={!hasUserSparked ? { scale: 1.05 } : {}}
                  whileTap={!hasUserSparked ? { scale: 0.95 } : {}}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-md font-semibold transition-all text-xs sm:text-sm ${
                    hasUserSparked
                      ? 'bg-green-500 text-white cursor-default'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl'
                  }`}
                >
                  {hasUserSparked ? (
                    <>
                      <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                      <span className="hidden sm:inline">Vous participez</span>
                      <span className="sm:hidden">✓</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Je m'associe</span>
                      <span className="sm:hidden">Mérite</span>
                    </>
                  )}
                </motion.button>

                {/* Spark animations */}
                <AnimatePresence>
                  {sparks.map(spark => (
                    <motion.div
                      key={spark.id}
                      initial={{ opacity: 1, scale: 0, x: spark.x, y: spark.y }}
                      animate={{
                        opacity: 0,
                        scale: 2,
                        x: spark.x + (Math.random() - 0.5) * 100,
                        y: spark.y - 100,
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="absolute pointer-events-none"
                    >
                      <Sparkles className="w-6 h-6 text-amber-400" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
