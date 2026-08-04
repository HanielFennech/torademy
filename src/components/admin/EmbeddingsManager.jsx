import { useState, useEffect } from 'react';
import { useVectorSearch } from '../../hooks/useVectorSearch';
import { supabase } from '../../lib/supabase/client';

export default function EmbeddingsManager() {
  const { generateEmbeddings } = useVectorSearch();
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [batchSize, setBatchSize] = useState(10);

  const fetchStats = async () => {
    try {
      const { count: total, error: totalError } = await supabase
        .from('lessons')
        .select('id', { count: 'exact', head: true })
        .or('is_hidden.is.null,is_hidden.eq.false');

      if (totalError) throw totalError;

      const { count: completed, error: embeddingsError } = await supabase
        .from('lessons')
        .select('id', { count: 'exact', head: true })
        .or('is_hidden.is.null,is_hidden.eq.false')
        .not('embedding', 'is', null);

      if (embeddingsError) throw embeddingsError;

      const totalCount = total || 0;
      const completedCount = completed || 0;
      const remaining = totalCount - completedCount;

      console.log('Stats:', { totalCount, completedCount, remaining });
      setStats({ total: totalCount, completed: completedCount, remaining });
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError(err.message);
    }
  };

  const handleGenerateAll = async () => {
    setIsGenerating(true);
    setError(null);
    setProgress({ processed: 0, success: 0, failed: 0, errors: [] });

    try {
      await fetchStats();

      let hasMore = true;
      let totalProcessed = 0;
      let totalSuccess = 0;
      let totalFailed = 0;
      let allErrors = [];

      while (hasMore) {
        const result = await generateEmbeddings(null, batchSize);

        if (result.processed === 0) {
          hasMore = false;
        } else {
          totalProcessed += result.processed;
          totalSuccess += result.success;
          totalFailed += result.failed;
          allErrors = [...allErrors, ...result.errors];

          setProgress({
            processed: totalProcessed,
            success: totalSuccess,
            failed: totalFailed,
            errors: allErrors,
          });

          if (result.processed < batchSize) {
            hasMore = false;
          }
        }
      }

      await fetchStats();
    } catch (err) {
      console.error('Error generating embeddings:', err);
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateBatch = async () => {
    setIsGenerating(true);
    setError(null);
    setProgress(null);

    try {
      const result = await generateEmbeddings(null, batchSize);
      setProgress({
        processed: result.processed,
        success: result.success,
        failed: result.failed,
        errors: result.errors || [],
      });
      await fetchStats();
    } catch (err) {
      console.error('Error generating embeddings:', err);
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Génération d'Embeddings (Gratuit)
        </h2>
        <p className="text-sm text-gray-600">
          Utilise le modèle gratuit gte-small de Supabase pour générer les embeddings vectoriels.
          Aucune clé API OpenAI requise.
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Total de leçons</div>
            <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Avec embeddings</div>
            <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Restantes</div>
            <div className="text-3xl font-bold text-orange-600">{stats.remaining}</div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Taille du lot (batch)
        </label>
        <input
          type="number"
          value={batchSize}
          onChange={(e) => setBatchSize(Math.max(1, Math.min(100, parseInt(e.target.value) || 10)))}
          min="1"
          max="100"
          className="w-32 px-3 py-2 border border-gray-300 rounded-md"
          disabled={isGenerating}
        />
        <p className="text-xs text-gray-500 mt-1">
          Nombre de leçons à traiter par lot (1-100)
        </p>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={handleGenerateBatch}
          disabled={isGenerating || stats?.remaining === 0}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isGenerating ? 'Génération en cours...' : `Générer ${batchSize} leçons`}
        </button>

        <button
          onClick={handleGenerateAll}
          disabled={isGenerating || stats?.remaining === 0}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isGenerating ? 'Génération en cours...' : 'Tout générer'}
        </button>

        <button
          onClick={fetchStats}
          disabled={isGenerating}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Actualiser
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6">
          <strong>Erreur :</strong> {error}
        </div>
      )}

      {progress && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Progression</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Traités :</span>
              <span className="font-semibold">{progress.processed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-green-600">Réussis :</span>
              <span className="font-semibold text-green-600">{progress.success}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-600">Échoués :</span>
              <span className="font-semibold text-red-600">{progress.failed}</span>
            </div>
          </div>

          {progress.errors && progress.errors.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold text-red-800 mb-2">Erreurs :</h4>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {progress.errors.map((err, idx) => (
                  <div key={idx} className="text-xs text-red-700">
                    Leçon {err.lessonId}: {err.error}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">À propos des embeddings</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Utilise le modèle gte-small (384 dimensions)</li>
          <li>• Totalement gratuit via Supabase AI</li>
          <li>• Permet la recherche sémantique avancée</li>
          <li>• Se génère automatiquement en arrière-plan</li>
        </ul>
      </div>
    </div>
  );
}
