import { motion } from 'framer-motion';
import { Sparkles, Users, TrendingUp, Clock, Heart } from 'lucide-react';
import { useUserDedicationHistory } from '../../hooks/useLessonDedication';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

const DEDICATION_TYPE_ICONS = {
  'Refoua': '💊',
  'Leilouy Nichmat': '🕯️',
  'Hatslaha': '🌟',
  'Mariage': '💍',
  'Naissance': '👶',
  'Autre': '✨'
};

export function DedicationDashboard() {
  const { history, loading } = useUserDedicationHistory();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activeDedications = history.filter(d => d.is_active);
  const pastDedications = history.filter(d => !d.is_active);

  const totalViews = history.reduce((sum, d) => sum + d.total_views, 0);
  const totalSparks = history.reduce((sum, d) => sum + d.total_sparks, 0);
  const totalMerit = totalViews + totalSparks;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-500" />
          Mes Dédicaces
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Suivez l'impact spirituel de vos dédicaces
        </p>
      </div>

      {/* Stats Overview */}
      {history.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                  {totalMerit}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Mérite Total
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {totalViews}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Vues Totales
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-pink-500/20 rounded-lg">
                <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {totalSparks}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Associations
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Active Dedications */}
      {activeDedications.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5 text-green-500" />
            Dédicaces actives
          </h3>
          <div className="space-y-3">
            {activeDedications.map((dedication) => (
              <DedicationCard key={dedication.id} dedication={dedication} isActive={true} />
            ))}
          </div>
        </div>
      )}

      {/* Past Dedications */}
      {pastDedications.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Historique
          </h3>
          <div className="space-y-3">
            {pastDedications.map((dedication) => (
              <DedicationCard key={dedication.id} dedication={dedication} isActive={false} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {history.length === 0 && (
        <div className="text-center py-12">
          <div className="mb-4">
            <Sparkles className="w-16 h-16 text-gray-400 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Aucune dédicace pour le moment
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Dédiez un cours pour générer du mérite spirituel
          </p>
        </div>
      )}
    </div>
  );
}

function DedicationCard({ dedication, isActive }) {
  return (
    <Link to={`/lesson/${dedication.lesson_id}`}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        className={`bg-white dark:bg-gray-800 border rounded-xl p-4 transition-all ${
          isActive
            ? 'border-green-500 shadow-lg'
            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
        }`}
      >
        <div className="flex items-start gap-4">
          <span className="text-3xl">{DEDICATION_TYPE_ICONS[dedication.dedication_type]}</span>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                {dedication.lesson_name}
              </h4>
              {isActive && (
                <span className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full whitespace-nowrap">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Active
                </span>
              )}
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {dedication.dedication_type} • {dedication.recipient_name}
            </p>

            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                <Users className="w-4 h-4" />
                <span>{dedication.total_views} vues</span>
              </div>
              <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <Sparkles className="w-4 h-4" />
                <span>{dedication.total_sparks} mérites</span>
              </div>
              <div className="ml-auto text-xs text-gray-500 dark:text-gray-500">
                {formatDistanceToNow(new Date(dedication.starts_at), {
                  addSuffix: true,
                  locale: fr,
                })}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
