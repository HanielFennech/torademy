import { useState, useEffect } from 'react';
import { offlineService } from '../lib/services/offlineService';
import toast from 'react-hot-toast';

export function useOfflineLesson() {
  const [offlineLessons, setOfflineLessons] = useState([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [offlineStats, setOfflineStats] = useState({ count: 0, totalSizeMB: '0' });

  useEffect(() => {
    loadOfflineLessons();
  }, []);

  const loadOfflineLessons = async () => {
    try {
      const lessons = await offlineService.getAllOfflineLessons();
      setOfflineLessons(lessons);

      const stats = await offlineService.getOfflineStats();
      setOfflineStats(stats);
    } catch (error) {
      console.error('Error loading offline lessons:', error);
    }
  };

  const downloadLesson = async (lesson) => {
    if (!lesson) return;

    setIsDownloading(true);
    setDownloadProgress({ lessonId: lesson.id, status: 'downloading' });

    try {
      toast.loading(`Téléchargement de "${lesson.name}"...`, { id: `download-${lesson.id}` });

      const result = await offlineService.downloadLesson(lesson);

      toast.success(`"${lesson.name}" est maintenant disponible hors ligne`, {
        id: `download-${lesson.id}`,
      });

      await loadOfflineLessons();
      return result;
    } catch (error) {
      console.error('Error downloading lesson:', error);
      toast.error(`Erreur lors du téléchargement: ${error.message}`, {
        id: `download-${lesson.id}`,
      });
      throw error;
    } finally {
      setIsDownloading(false);
      setDownloadProgress(null);
    }
  };

  const deleteLesson = async (lessonId, lessonName = '') => {
    try {
      await offlineService.deleteLesson(lessonId);
      toast.success(`"${lessonName}" supprimé des téléchargements`);
      await loadOfflineLessons();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast.error('Erreur lors de la suppression');
      throw error;
    }
  };

  const getOfflineLesson = async (lessonId) => {
    try {
      return await offlineService.getOfflineLesson(lessonId);
    } catch (error) {
      console.error('Error getting offline lesson:', error);
      return null;
    }
  };

  const isLessonOffline = async (lessonId) => {
    try {
      return await offlineService.isLessonOffline(lessonId);
    } catch (error) {
      console.error('Error checking offline status:', error);
      return false;
    }
  };

  const clearAllOfflineData = async () => {
    try {
      await offlineService.clearAllOfflineData();
      toast.success('Tous les téléchargements ont été supprimés');
      await loadOfflineLessons();
    } catch (error) {
      console.error('Error clearing offline data:', error);
      toast.error('Erreur lors de la suppression');
      throw error;
    }
  };

  return {
    offlineLessons,
    offlineStats,
    isDownloading,
    downloadProgress,
    downloadLesson,
    deleteLesson,
    getOfflineLesson,
    isLessonOffline,
    clearAllOfflineData,
    refreshOfflineLessons: loadOfflineLessons,
  };
}
