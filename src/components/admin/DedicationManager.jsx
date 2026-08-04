import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase/client';
import toast from 'react-hot-toast';
import { Trash2, Sparkles, Clock, Users, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEDICATION_TYPE_ICONS = {
  'Refoua': '💊',
  'Leilouy Nichmat': '🕯️',
  'Hatslaha': '🌟',
  'Mariage': '💍',
  'Naissance': '👶',
  'Autre': '✨'
};

export function DedicationManager() {
  const [dedications, setDedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, expired
  const navigate = useNavigate();

  useEffect(() => {
    fetchDedications();
  }, []);

  const fetchDedications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('lesson_dedications')
        .select(`
          *,
          lessons(id, name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setDedications(data || []);
    } catch (error) {
      console.error('Error fetching dedications:', error);
      toast.error('Erreur lors du chargement des dédicaces');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette dédicace ?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('lesson_dedications')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Dédicace supprimée');
      fetchDedications();
    } catch (error) {
      console.error('Error deleting dedication:', error);
      toast.error('Erreur lors de la suppression');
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
    if (filter === 'expired') return !isActive(d.ends_at);
    return true;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Gestion des Dédicaces
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Toutes ({dedications.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'active'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Actives ({dedications.filter(d => isActive(d.ends_at)).length})
          </button>
          <button
            onClick={() => setFilter('expired')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'expired'
                ? 'bg-red-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Expirées ({dedications.filter(d => !isActive(d.ends_at)).length})
          </button>
        </div>
      </div>

      {filteredDedications.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Aucune dédicace trouvée</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredDedications.map((dedication) => (
            <div
              key={dedication.id}
              className={`bg-white dark:bg-gray-800 rounded-lg border-2 p-4 ${
                isActive(dedication.ends_at)
                  ? 'border-amber-400 dark:border-amber-600'
                  : 'border-gray-200 dark:border-gray-700 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">
                      {DEDICATION_TYPE_ICONS[dedication.dedication_type]}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      isActive(dedication.ends_at)
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {isActive(dedication.ends_at) ? 'Active' : 'Expirée'}
                    </span>
                  </div>

                  <div className="mb-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Type: <span className="font-medium text-gray-900 dark:text-white">
                        {dedication.dedication_type}
                      </span>
                    </p>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">
                      {dedication.recipient_name}
                    </p>
                    {dedication.custom_message && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 italic mt-1">
                        "{dedication.custom_message}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatTimeRemaining(dedication.ends_at)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{dedication.total_views} vues</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{dedication.total_sparks} mérites</span>
                    </div>
                  </div>

                  {dedication.lessons && (
                    <div className="mt-2 text-sm">
                      <button
                        onClick={() => navigate(`/lesson/${dedication.lesson_id}`)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {dedication.lessons.name}
                      </button>
                    </div>
                  )}

                  <div className="mt-2 text-xs text-gray-500">
                    Créé le {new Date(dedication.created_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(dedication.id)}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
