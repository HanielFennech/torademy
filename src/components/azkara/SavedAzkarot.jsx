import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../lib/auth/AuthContext';
import { formatGregorianDate, formatHebrewName, getUpcomingAzkarot } from '../../utils/azkaraUtils';
import toast from 'react-hot-toast';

export default function SavedAzkarot() {
  const { user } = useAuth();
  const [azkarot, setAzkarot] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upcomingDates, setUpcomingDates] = useState([]);

  useEffect(() => {
    if (user) {
      loadAzkarot();
    }
  }, [user]);

  const loadAzkarot = async () => {
    try {
      const { data, error } = await supabase
        .from('azkarot')
        .select('*')
        .eq('user_id', user.id)
        .order('death_date', { ascending: false });

      if (error) throw error;

      setAzkarot(data || []);
      setUpcomingDates(getUpcomingAzkarot(data || []));
    } catch (error) {
      console.error('Error loading azkarot:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const toggleNotifications = async (id, currentValue) => {
    try {
      const { error } = await supabase
        .from('azkarot')
        .update({ notifications_enabled: !currentValue })
        .eq('id', id);

      if (error) throw error;

      toast.success(
        !currentValue ? 'Notifications activées' : 'Notifications désactivées'
      );
      loadAzkarot();
    } catch (error) {
      console.error('Error toggling notifications:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const deleteAzkara = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette azkara ?')) {
      return;
    }

    try {
      const { error } = await supabase.from('azkarot').delete().eq('id', id);

      if (error) throw error;

      toast.success('Azkara supprimée');
      loadAzkarot();
    } catch (error) {
      console.error('Error deleting azkara:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  if (!user) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <p className="text-yellow-800 dark:text-yellow-200">
          Connectez-vous pour voir vos azkarot sauvegardées
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {upcomingDates.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4">
            Prochaines commémorations
          </h3>
          <div className="space-y-3">
            {upcomingDates.slice(0, 5).map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-800 last:border-0"
              >
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100" dir="rtl">
                    {item.deceasedName}
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {item.label}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-blue-900 dark:text-blue-100">
                    {formatGregorianDate(item.date)}
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    dans {item.daysUntil} jour{item.daysUntil > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Mes Azkarot sauvegardées
        </h3>

        {azkarot.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">
            Aucune azkara sauvegardée pour le moment
          </p>
        ) : (
          <div className="space-y-4">
            {azkarot.map((azkara) => (
              <div
                key={azkara.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white" dir="rtl">
                      {formatHebrewName(
                        azkara.deceased_name_hebrew,
                        azkara.deceased_name_relation,
                        azkara.mother_name_hebrew
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Décès: {formatGregorianDate(azkara.death_date)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        toggleNotifications(azkara.id, azkara.notifications_enabled)
                      }
                      className={`p-2 rounded-lg transition-colors ${
                        azkara.notifications_enabled
                          ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                      }`}
                      title={
                        azkara.notifications_enabled
                          ? 'Notifications activées'
                          : 'Notifications désactivées'
                      }
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                      </svg>
                    </button>

                    <button
                      onClick={() => deleteAzkara(azkara.id)}
                      className="p-2 bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
                      title="Supprimer"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded p-2">
                    <span className="text-gray-600 dark:text-gray-400">Shiva:</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatGregorianDate(azkara.shiva_date)}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded p-2">
                    <span className="text-gray-600 dark:text-gray-400">Shloshim:</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatGregorianDate(azkara.shloshim_date)}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded p-2">
                    <span className="text-gray-600 dark:text-gray-400">11 mois:</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatGregorianDate(azkara.eleven_months_date)}
                    </p>
                  </div>
                  {azkara.thirteen_months_date && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 rounded p-2">
                      <div className="flex items-center gap-1">
                        <span className="text-gray-600 dark:text-gray-400">13 mois:</span>
                        <span className="text-xs bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 px-1 rounded">
                          opt.
                        </span>
                      </div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formatGregorianDate(azkara.thirteen_months_date)}
                      </p>
                    </div>
                  )}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded p-2">
                    <span className="text-gray-600 dark:text-gray-400">Yahrtzeit:</span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatGregorianDate(azkara.first_year_date)}
                    </p>
                  </div>
                </div>

                {azkara.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{azkara.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
