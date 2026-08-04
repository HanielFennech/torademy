import { Capacitor } from '@capacitor/core';

const OFFLINE_DB_KEY = 'torademy_offline_lessons';
const OFFLINE_DIR = 'torademy_offline';

const isNative = Capacitor.isNativePlatform();

class OfflineService {
  constructor() {
    this.db = null;
    this.Filesystem = null;
    this.Directory = null;
    this.filesystemLoaded = false;
    this.initDB();
  }

  async loadFilesystem() {
    if (this.filesystemLoaded) return;
    if (!isNative) {
      this.filesystemLoaded = true;
      return;
    }

    try {
      const moduleName = '@capacitor/' + 'filesystem';
      const capacitorFilesystem = await import(/* @vite-ignore */ moduleName);
      this.Filesystem = capacitorFilesystem.Filesystem;
      this.Directory = capacitorFilesystem.Directory;
      this.filesystemLoaded = true;
    } catch (error) {
      console.warn('Filesystem plugin not available:', error);
      this.filesystemLoaded = true;
    }
  }

  async initDB() {
    if (!isNative) {
      const stored = localStorage.getItem(OFFLINE_DB_KEY);
      this.db = stored ? JSON.parse(stored) : {};
      return;
    }

    await this.loadFilesystem();

    try {
      await this.Filesystem.mkdir({
        path: OFFLINE_DIR,
        directory: this.Directory.Data,
        recursive: true,
      });
    } catch (error) {
      console.log('Directory already exists or error:', error);
    }

    const stored = localStorage.getItem(OFFLINE_DB_KEY);
    this.db = stored ? JSON.parse(stored) : {};
  }

  saveDB() {
    localStorage.setItem(OFFLINE_DB_KEY, JSON.stringify(this.db));
  }

  async downloadLesson(lesson) {
  if (!lesson || !lesson.id) throw new Error('Invalid lesson');

  const lessonData = {
    id: lesson.id,
    name: lesson.name,
    description: lesson.description,
    summary: lesson.summary,
    text: lesson.text,
    author: lesson.author,
    book_id: lesson.book_id,
    tags: lesson.tags || [],
    downloadedAt: new Date().toISOString(),
    audioPath: null,
    pdfPaths: [],
  };

  try {
    // Audio
    if (lesson.audio_url) {
      lessonData.audioPath = await this.downloadFile(
        lesson.audio_url,
        `${lesson.id}_audio`,
        'audio/mp3'
      );
    }

    // PDFs
    if (lesson.pdf_urls && Array.isArray(lesson.pdf_urls)) {
      for (let i = 0; i < lesson.pdf_urls.length; i++) {
        const pdfUrl = lesson.pdf_urls[i];
        const pdfPath = await this.downloadFile(
          pdfUrl,
          `${lesson.id}_pdf_${i}`,
          'application/pdf'
        );
        lessonData.pdfPaths.push(pdfPath);
      }
    }

    // Stockage
    this.db[lesson.id] = lessonData;
    this.saveDB(); // sur web, ça ne stocke que les URLs, pas les fichiers lourds

    return lessonData;
  } catch (error) {
    console.error('Error downloading lesson:', error);
    await this.deleteLesson(lesson.id);
    throw error;
  }
}


  async downloadFile(url, filename, mimeType) {
  if (!url) return null;

  await this.loadFilesystem();

  try {
    if (isNative && this.Filesystem) {
      // ==== Mobile ====
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const blob = await response.blob();
      const reader = new FileReader();
      const base64Data = await new Promise((resolve, reject) => {
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const extension = mimeType.includes('audio') ? 'mp3' : 'pdf';
      const path = `${OFFLINE_DIR}/${filename}.${extension}`;
      await this.Filesystem.writeFile({
        path,
        data: base64Data,
        directory: this.Directory.Data,
      });
      return path;
    } else {
      // ==== Web ====
      // On ne stocke pas le fichier en base64 → juste retourner l'URL
      return url;
    }
  } catch (error) {
    console.error('Error downloading file:', error);
    throw error;
  }
}



  async getOfflineLesson(lessonId) {
  if (!this.db) await this.initDB();

  const lessonData = this.db[lessonId];
  if (!lessonData) return null;

  try {
    if (isNative && this.Filesystem) {
      // Lecture mobile → comme avant
      if (lessonData.audioPath) {
        const audioFile = await this.Filesystem.readFile({
          path: lessonData.audioPath,
          directory: this.Directory.Data,
        });
        lessonData.audioData = `data:audio/mp3;base64,${audioFile.data}`;
      }
      if (lessonData.pdfPaths) {
        lessonData.pdfData = [];
        for (const pdfPath of lessonData.pdfPaths) {
          const pdfFile = await this.Filesystem.readFile({
            path: pdfPath,
            directory: this.Directory.Data,
          });
          lessonData.pdfData.push(`data:application/pdf;base64,${pdfFile.data}`);
        }
      }
    } else {
      // Web → juste retourner les URLs
      lessonData.audioData = lessonData.audioPath;
      lessonData.pdfData = lessonData.pdfPaths;
    }

    return lessonData;
  } catch (error) {
    console.error('Error reading offline lesson:', error);
    return lessonData;
  }
}


  async deleteLesson(lessonId) {
    if (!this.db) await this.initDB();

    await this.loadFilesystem();

    const lessonData = this.db[lessonId];
    if (!lessonData) return;

    try {
      if (isNative && this.Filesystem) {
        if (lessonData.audioPath) {
          try {
            await this.Filesystem.deleteFile({
              path: lessonData.audioPath,
              directory: this.Directory.Data,
            });
          } catch (error) {
            console.log('Error deleting audio file:', error);
          }
        }

        if (lessonData.pdfPaths) {
          for (const pdfPath of lessonData.pdfPaths) {
            try {
              await this.Filesystem.deleteFile({
                path: pdfPath,
                directory: this.Directory.Data,
              });
            } catch (error) {
              console.log('Error deleting PDF file:', error);
            }
          }
        }
      }

      delete this.db[lessonId];
      this.saveDB();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      throw error;
    }
  }

  async getAllOfflineLessons() {
    if (!this.db) await this.initDB();
    return Object.values(this.db);
  }

  async isLessonOffline(lessonId) {
    if (!this.db) await this.initDB();
    return !!this.db[lessonId];
  }

  async getOfflineStats() {
    if (!this.db) await this.initDB();

    await this.loadFilesystem();

    const lessons = Object.values(this.db);
    let totalSize = 0;

    if (isNative && this.Filesystem) {
      for (const lesson of lessons) {
        try {
          if (lesson.audioPath) {
            const audioStat = await this.Filesystem.stat({
              path: lesson.audioPath,
              directory: this.Directory.Data,
            });
            totalSize += audioStat.size || 0;
          }

          if (lesson.pdfPaths) {
            for (const pdfPath of lesson.pdfPaths) {
              const pdfStat = await this.Filesystem.stat({
                path: pdfPath,
                directory: this.Directory.Data,
              });
              totalSize += pdfStat.size || 0;
            }
          }
        } catch (error) {
          console.log('Error getting file stats:', error);
        }
      }
    }

    return {
      count: lessons.length,
      totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
    };
  }

  async clearAllOfflineData() {
    if (!this.db) await this.initDB();

    const lessonIds = Object.keys(this.db);

    for (const lessonId of lessonIds) {
      await this.deleteLesson(lessonId);
    }

    this.db = {};
    this.saveDB();
  }
}

export const offlineService = new OfflineService();
