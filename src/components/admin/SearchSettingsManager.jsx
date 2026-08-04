import React, { useState, useEffect } from 'react';
import { useSearchSettings } from '../../hooks/useSearchSettings';
import { SparklesIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export function SearchSettingsManager() {
  const { settings, loading, updateSettings } = useSearchSettings();
  const [formData, setFormData] = useState({
    use_vector_search: true,
    use_fallback_search: true,
    vector_similarity_threshold: 0.3,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    const result = await updateSettings(formData);

    if (result.success) {
      toast.success('Paramètres de recherche mis à jour !');
    } else {
      toast.error(`Erreur: ${result.error}`);
    }

    setIsSaving(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-20 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
          <SparklesIcon className="h-7 w-7 text-blue-600" />
          Paramètres de Recherche
        </h2>
        <p className="text-sm text-gray-600">
          Configurez le mode de recherche utilisé sur la plateforme
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <SparklesIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.use_vector_search}
                  onChange={(e) =>
                    setFormData({ ...formData, use_vector_search: e.target.checked })
                  }
                  className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <div>
                  <div className="font-semibold text-gray-900 text-lg">
                    Recherche Vectorielle IA
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Active la recherche sémantique avancée basée sur l'intelligence artificielle.
                    Cette technologie révolutionnaire comprend le sens de vos recherches pour
                    trouver les cours les plus pertinents, même avec des termes différents.
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {formData.use_vector_search && (
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 space-y-4">
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.use_fallback_search}
                  onChange={(e) =>
                    setFormData({ ...formData, use_fallback_search: e.target.checked })
                  }
                  className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <div>
                  <div className="font-medium text-gray-900">
                    Recherche classique de secours
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Si la recherche vectorielle ne trouve pas de résultats, utiliser
                    automatiquement la recherche classique comme alternative.
                  </div>
                </div>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seuil de similarité: {formData.vector_similarity_threshold.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={formData.vector_similarity_threshold}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    vector_similarity_threshold: parseFloat(e.target.value),
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Plus de résultats</span>
                <span>Plus précis</span>
              </div>
            </div>
          </div>
        )}

        {!formData.use_vector_search && (
          <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <MagnifyingGlassIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-lg">
                  Recherche Classique
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Utilise la recherche par mots-clés traditionnelle. Cette méthode nécessite
                  des termes exacts pour trouver les cours.
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                Enregistrement...
              </>
            ) : (
              <>
                <SparklesIcon className="h-5 w-5" />
                Enregistrer les paramètres
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">
          Pourquoi la recherche vectorielle est révolutionnaire ?
        </h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Comprend le contexte et le sens de vos recherches</li>
          <li>• Trouve des cours pertinents même avec des mots différents</li>
          <li>• Basé sur l'IA et l'apprentissage automatique</li>
          <li>• S'améliore automatiquement avec le temps</li>
          <li>• Complètement gratuit grâce à Supabase AI</li>
        </ul>
      </div>
    </div>
  );
}
