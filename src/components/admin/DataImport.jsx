import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api/client';
import { generateTestData } from '../../data';
import { LoadingSpinner } from './common/LoadingSpinner';
import { FileStructureImport } from './FileStructureImport';
import { ImportTemplateDisplay } from './ImportTemplateDisplay';

export function DataImport() {
  const [importData, setImportData] = useState('');
  const [error, setError] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [cleanupPassword, setCleanupPassword] = useState('');
  const queryClient = useQueryClient();

  // Initialize data mutation
  const initializeMutation = useMutation({
    mutationFn: async () => {
      try {
        const data = await generateTestData();
        if (!data || !Object.keys(data).length) {
          throw new Error('Failed to generate test data');
        }
        await api.saveData(data);
        return data;
      } catch (error) {
        console.error('Error initializing data:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['themes']);
      queryClient.invalidateQueries(['books']);
      queryClient.invalidateQueries(['chapters']);
      queryClient.invalidateQueries(['lessons']);
      setImportData('');
      setError(null);
      setImportResult({
        themes: data.themes?.length || 0,
        books: data.books?.length || 0,
        chapters: data.chapters?.length || 0,
        lessons: data.lessons?.length || 0
      });
    },
    onError: (error) => {
      setError(error.message);
      setImportResult(null);
    }
  });

  // Custom import mutation
  const customImportMutation = useMutation({
    mutationFn: async (jsonData) => {
      try {
        const data = JSON.parse(jsonData);
        await api.saveData(data);
        return data;
      } catch (error) {
        throw new Error('Invalid JSON format');
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries();
      setImportResult({
        themes: data.themes?.length || 0,
        books: data.books?.length || 0,
        chapters: data.chapters?.length || 0,
        lessons: data.lessons?.length || 0
      });
      setImportData('');
      setError(null);
    },
    onError: (error) => {
      setError(error.message);
      setImportResult(null);
    }
  });

  // Database cleanup mutation
  const cleanupMutation = useMutation({
    mutationFn: async (password) => {
      if (password !== 'ERASE000') {
        throw new Error('Invalid password');
      }
      await api.saveData({
        themes: [],
        authors: [],
        books: [],
        chapters: [],
        lessons: [],
        stats: {},
        settings: {
          banner: {
            mode: 'latest',
            customLessons: []
          }
        },
        studyGroups: []
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      setImportResult({
        themes: 0,
        books: 0,
        chapters: 0,
        lessons: 0
      });
      setCleanupPassword('');
      setError(null);
    },
    onError: (error) => {
      setError(error.message);
    }
  });

  const handleInitializeData = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir réinitialiser toutes les données ? Cette action est irréversible.')) {
      await initializeMutation.mutateAsync();
    }
  };

  const handleCustomImport = async (e) => {
    e.preventDefault();
    if (!importData.trim()) {
      setError('Veuillez entrer des données JSON');
      return;
    }
    await customImportMutation.mutateAsync(importData);
  };

  const handleCleanup = async (e) => {
    e.preventDefault();
    if (window.confirm('ATTENTION: Cette action va effacer TOUTES les données de la base. Cette action est IRRÉVERSIBLE. Êtes-vous sûr de vouloir continuer ?')) {
      await cleanupMutation.mutateAsync(cleanupPassword);
    }
  };

  if (initializeMutation.isLoading || customImportMutation.isLoading || cleanupMutation.isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* File Structure Import */}
      <FileStructureImport />

      {/* JSON Import */}
      <div className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
            Import JSON
          </h3>

          <div className="space-y-6">
            {/* Initialize Data Button */}
            <div>
              <button
                onClick={handleInitializeData}
                disabled={initializeMutation.isLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
              >
                Réinitialiser les données
              </button>
              <p className="mt-2 text-sm text-gray-500">
                Réinitialise toutes les données avec le jeu de données par défaut
              </p>
            </div>

            {/* Custom Import Form */}
            <div className="mt-6 border-t pt-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Import personnalisé</h4>
              <form onSubmit={handleCustomImport}>
                <textarea
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  rows={10}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  placeholder="Collez votre JSON ici..."
                />
                <button
                  type="submit"
                  disabled={customImportMutation.isLoading}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
                >
                  Importer
                </button>
              </form>
            </div>

            {/* Database Cleanup Form */}
            <div className="mt-6 border-t pt-6">
              <h4 className="text-md font-medium text-red-600 mb-4">Nettoyage de la base de données</h4>
              <form onSubmit={handleCleanup} className="flex gap-4 items-end">
                <div className="flex-grow">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe de sécurité
                  </label>
                  <input
                    type="password"
                    value={cleanupPassword}
                    onChange={(e) => setCleanupPassword(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="Entrez le mot de passe de sécurité"
                  />
                </div>
                <button
                  type="submit"
                  disabled={cleanupMutation.isLoading || !cleanupPassword}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400"
                >
                  Effacer toutes les données
                </button>
              </form>
            </div>

            {error && (
              <div className="text-red-600 text-sm">
                {error}
              </div>
            )}

            {importResult && (
              <div className="text-green-600 text-sm">
                Importation réussie! Résultats:
                <ul className="mt-2 list-disc list-inside">
                  <li>{importResult.themes} thèmes importés</li>
                  <li>{importResult.books} livres importés</li>
                  <li>{importResult.chapters} chapitres importés</li>
                  <li>{importResult.lessons} leçons importés</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Import Templates */}
      <ImportTemplateDisplay />
    </div>
  );
}