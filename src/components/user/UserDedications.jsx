import { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth/AuthContext';
import { supabase } from '../../lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Clock, Users, ExternalLink, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEDICATION_TYPE_ICONS = {
  'Refoua': '💊',
  'Leilouy Nichmat': '🕯️',
  'Hatslaha': '🌟',
  'Mariage': '💍',
  'Naissance': '👶',
  'Autre': '✨'
};

export function UserDedications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dedications, setDedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active'); // active, all

  useEffect(() => {
    if (user) {
      fetchDedications();
    }
  }, [user]);

  const fetchDedications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('lesson_dedications')
        .select(`
          *,
          lessons(id, name, slug)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setDedications(data || []);
    } catch (error) {
      // Error silently handled
    } finally {
      setLoading(false);
    }
  };

  const formatTimeRemaining = (endsAt) => {
    const now = new Date();
    const end = new Date(endsAt);
    const diff = end - now;

    if (diff <= 0) return 'Expiré';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}j ${hours % 24}h`;
    }
    return `${hours}h ${minutes}m`;
  };

  const isActive = (endsAt) => {
    return new Date(endsAt) > new Date();
  };

  const filteredDedications = dedications.filter(d => {
    if (filter === 'active') return isActive(d.ends_at);
    return true;
  });

  if (!user) return null;

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600"></div>
        </div>
      </div>
    );
  }

  if (dedications.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Mes Dédicaces
        </h3>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <p>Vous n'avez pas encore créé de dédicace</p>
          <p className="text-sm mt-2">Dédiez un cours pour une intention spéciale</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Mes Dédicaces ({filteredDedications.length})
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('active')}
            className={`text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-lg transition-colors ${
              filter === 'active'
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
            }`}
          >
            Actives ({dedications.filter(d => isActive(d.ends_at)).length})
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
            }`}
          >
            Toutes
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {filteredDedications.map((dedication, index) => (
            <motion.div
              key={dedication.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              className={`border-2 rounded-lg p-3 sm:p-4 ${
                isActive(dedication.ends_at)
                  ? 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/10'
                  : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/20 opacity-70'
              }`}
            >
              <div className="flex items-start gap-2 sm:gap-3">
                <span className="text-xl sm:text-2xl">
                  {DEDICATION_TYPE_ICONS[dedication.dedication_type]}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {dedication.dedication_type}
                      </p>
                      <p className="text-sm sm:text-base font-medium text-gray-800 dark:text-gray-200 break-words">
                        {dedication.recipient_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs whitespace-nowrap text-gray-600 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimeRemaining(dedication.ends_at)}</span>
                    </div>
                  </div>

                  {dedication.custom_message && (
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 italic mb-2 line-clamp-1">
                      "{dedication.custom_message}"
                    </p>
                  )}

                  {/* Goal Progress */}
                  {dedication.goal && (
                    <div className="mb-2">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-600 dark:text-gray-400">
                          {dedication.total_sparks}/{dedication.goal}
                        </span>
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          {Math.round((dedication.total_sparks / dedication.goal) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          style={{ width: `${Math.min((dedication.total_sparks / dedication.goal) * 100, 100)}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            dedication.total_sparks >= dedication.goal
                              ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                              : 'bg-gradient-to-r from-amber-500 to-yellow-500'
                          }`}
                        />
                      </div>
                      {dedication.goal_reached_at && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                          <Trophy className="w-3 h-3" /> Objectif atteint !
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{dedication.total_views}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          {dedication.total_sparks}
                        </span>
                      </div>
                    </div>

                    {dedication.lessons && (
                      <button
                        onClick={() => navigate(`/lesson/${dedication.lessons.slug || dedication.lesson_id}`)}
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="hidden sm:inline">Voir le cours</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
