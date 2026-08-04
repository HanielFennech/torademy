import React, { useState, useEffect, useCallback } from 'react';
import { Download, Check, Trash2 } from 'lucide-react';
import { useOfflineLesson } from '../../hooks/useOfflineLesson';

export function DownloadButton({ lesson }) {
  const { downloadLesson, deleteLesson } = useOfflineLesson();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  const handleDownload = async () => {
    if (!lesson) return;

    setIsDownloading(true);
    try {
      if (isOffline) {
        if (window.confirm(`Supprimer "${lesson.name}" des téléchargements ?`)) {
          await deleteLesson(lesson.id, lesson.name);
          setIsOffline(false);
        }
      } else {
        await downloadLesson(lesson);
        setIsOffline(true);
      }
    } catch (err) {
      console.error('Erreur téléchargement:', err);
      alert('Erreur lors du téléchargement');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isDownloading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
        isOffline
          ? 'bg-green-100 text-green-700 hover:bg-green-200'
          : 'bg-sky-100 text-sky-700 hover:bg-sky-200'
      } ${isDownloading ? 'opacity-50 cursor-not-allowed' : ''}`}
      title={isOffline ? 'Disponible hors ligne' : 'Télécharger pour accès hors ligne'}
    >
      {isOffline ? 'Hors ligne' : 'Télécharger'}
    </button>
  );
}

