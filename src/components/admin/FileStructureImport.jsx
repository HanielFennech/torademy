import React, { useState } from 'react';
import { saveFileStructure } from '../../utils/parseFileStructure';
import { useVectorSearch } from '../../hooks/useVectorSearch';

export function FileStructureImport() {
  const [structure, setStructure] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const { generateEmbeddings } = useVectorSearch();

  const handleImport = async () => {
    if (!structure.trim()) {
      setError('Veuillez entrer une structure de dossiers');
      return;
    }

    setIsImporting(true);
    setError(null);
    setResult(null);

    try {
      const data = await saveFileStructure(structure);
      setResult({
        themes: data.themes.length,
        books: data.books.length,
        lessons: data.lessons.length
      });

      // Générer automatiquement les embeddings pour les nouvelles leçons
      if (data.lessonIds && data.lessonIds.length > 0) {
        try {
          await generateEmbeddings(data.lessonIds, 10);
        } catch (embError) {
          console.error('Error generating embeddings:', embError);
        }
      }
    } catch (err) {
      console.error('Error importing structure:', err);
      setError('Erreur lors de l\'import de la structure');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
          Importer une structure de dossiers
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Structure des dossiers
            </label>
            <textarea
              value={structure}
              onChange={(e) => setStructure(e.target.value)}
              rows={15}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              placeholder={`Daf_Yomi\n  Moed\n    Shabbat\n      page2.mp3\n      page3.mp3\nHok_Leisrael\n  Bereshith\n    1.Bereshith\n      lundi.mp3\n      mardi.mp3`}
            />
            <p className="mt-2 text-sm text-gray-500">
              Collez la structure de vos dossiers avec l'indentation appropriée (espaces)
            </p>
          </div>

          <button
            onClick={handleImport}
            disabled={isImporting}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
          >
            {isImporting ? 'Import en cours...' : 'Importer la structure'}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4">
              {error}
            </div>
          )}

          {result && (
            <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4">
              Import réussi !
              <ul className="mt-2 list-disc list-inside">
                <li>{result.themes} thèmes importés</li>
                <li>{result.books} livres importés</li>
                <li>{result.lessons} leçons importés</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}