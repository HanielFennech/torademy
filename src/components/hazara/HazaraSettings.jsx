import React from 'react';
import { useHazara } from '../../hooks/useHazara';
import { motion } from 'framer-motion';
import { 
  CogIcon, 
  BellIcon, 
  AcademicCapIcon,
  InformationCircleIcon 
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export function HazaraSettings() {
  const { settings, updateSettings, isUpdatingSettings, hazaraStats } = useHazara();

  const handleToggleSetting = async (key, value) => {
    try {
      await updateSettings({ [key]: value });
      toast.success('Paramètres mis à jour');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  if (!settings) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <AcademicCapIcon className="h-6 w-6 mr-2" />
        Système Hazara (Révisions)
      </h2>

      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <p className="text-2xl font-bold text-blue-900">{hazaraStats.total}</p>
          <p className="text-sm text-blue-700">Cours en révision</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <p className="text-2xl font-bold text-green-900">{hazaraStats.completed}</p>
          <p className="text-sm text-green-700">Hazara terminées</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <p className="text-2xl font-bold text-orange-900">{hazaraStats.inProgress}</p>
          <p className="text-sm text-orange-700">En cours</p>
        </div>
      </div>

      {/* Explication de la méthode */}
      <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
        <div className="flex items-start gap-3">
          <InformationCircleIcon className="h-6 w-6 text-indigo-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-indigo-900 mb-2">
              Méthode du Rav Meir Mazouz (Makor Neeman Tome 3, Réponse 1516)
            </h3>
            <p className="text-sm text-indigo-800 mb-3">
              Pour mémoriser durablement un cours, il faut l'étudier selon ce planning :
            </p>
            <ol className="text-sm text-indigo-700 space-y-1">
              <li>1. <strong>Étude initiale</strong> - Première fois</li>
              <li>2. <strong>Révision immédiate</strong> - Deuxième fois (même jour)</li>
              <li>3. <strong>Après 1 semaine</strong> - Première révision</li>
              <li>4. <strong>Après 1 mois</strong> - Deuxième révision</li>
              <li>5. <strong>Après 2 mois</strong> - Troisième révision</li>
              <li>6. <strong>Après 3 mois</strong> - Révision finale</li>
            </ol>
            <p className="text-sm text-indigo-800 mt-3 font-medium">
              Après ces 6 étapes, le cours reste définitivement en mémoire.
            </p>
          </div>
        </div>
      </div>

      {/* Paramètres */}
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <AcademicCapIcon className="h-6 w-6 text-gray-600" />
            <div>
              <h3 className="font-medium text-gray-900">Activer la Hazara</h3>
              <p className="text-sm text-gray-600">
                Créer automatiquement des plannings de révision pour vos cours terminés
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.hazara_enabled}
              onChange={(e) => handleToggleSetting('hazara_enabled', e.target.checked)}
              disabled={isUpdatingSettings}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <BellIcon className="h-6 w-6 text-gray-600" />
            <div>
              <h3 className="font-medium text-gray-900">Notifications Hazara</h3>
              <p className="text-sm text-gray-600">
                Recevoir des rappels pour vos révisions quotidiennes
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.hazara_notifications}
              onChange={(e) => handleToggleSetting('hazara_notifications', e.target.checked)}
              disabled={isUpdatingSettings || !settings.hazara_enabled}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 disabled:opacity-50"></div>
          </label>
        </div>
      </div>

      {/* Informations supplémentaires */}
      <div className="mt-6 text-sm text-gray-600">
        <p>
          <strong>Comment ça marche :</strong> Quand vous terminez un cours, un planning de révision 
          est automatiquement créé. Vous recevrez des rappels aux dates appropriées pour réviser 
          le cours selon la méthode scientifique du Rav Meir Mazouz.
        </p>
      </div>
    </div>
  );
}