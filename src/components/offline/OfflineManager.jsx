import React from 'react';
import { useOfflineLesson } from '../../hooks/useOfflineLesson';
import { Download, Trash2, HardDrive } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function OfflineManager() {
  const {
    offlineLessons,
    offlineStats,
    deleteLesson,
    clearAllOfflineData,
  } = useOfflineLesson();

  const navigate = useNavigate();

  const handleDeleteLesson = async (lessonId, lessonName) => {
    if (window.confirm(`Voulez-vous vraiment supprimer "${lessonName}" ?`)) {
      await deleteLesson(lessonId, lessonName);
    }
  };

  const handleClearAll = async () => {
    if (
      window.confirm(
        `Voulez-vous vraiment supprimer tous les ${offlineStats.count} cours téléchargés ?`
      )
    ) {
      await clearAllOfflineData();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Téléchargements Offline
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez vos cours téléchargés pour une consultation hors ligne
        </p>
      </div>

      <div className="bg-gradient-to-r from-sky-50 to-cyan-50 dark:from-sky-900/20 dark:to-cyan-900/20 rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <HardDrive className="w-12 h-12 text-sky-600 dark:text-sky-400" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Espace utilisé
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {offlineStats.count} cours - {offlineStats.totalSizeMB} MB
              </p>
            </div>
          </div>
          {offlineStats.count > 0 && (
            <button
              onClick={handleClearAll}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Tout supprimer
            </button>
          )}
        </div>
      </div>

      {offlineLessons.length === 0 ? (
        <div className="text-center py-16">
          <Download className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Aucun cours téléchargé
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Téléchargez des cours pour les consulter hors ligne
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg transition-colors"
          >
            Découvrir les cours
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {offlineLessons.map((lesson) => (
            <div
              key={lesson.id}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 truncate">
                    {lesson.name}
                  </h3>
                  {lesson.author && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {lesson.author}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    {lesson.audioPath && (
                      <span className="flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        Audio
                      </span>
                    )}
                    {lesson.pdfPaths && lesson.pdfPaths.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        {lesson.pdfPaths.length} PDF
                      </span>
                    )}
                    <span>
                      Téléchargé le{' '}
                      {new Date(lesson.downloadedAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/lesson/${lesson.id}`)}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm rounded-lg transition-colors"
                  >
                    Ouvrir
                  </button>
                  <button
                    onClick={() => handleDeleteLesson(lesson.id, lesson.name)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
