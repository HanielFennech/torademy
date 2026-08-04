import React from 'react';
import { AudioPlayer } from '../lesson/AudioPlayer';
import { PDFViewer } from '../pdf/PDFViewer';

export function LessonPreview({ lesson }) {
  if (!lesson) {
    return (
      <div className="bg-white p-4 rounded-lg shadow text-center text-gray-500">
        Sélectionnez un cours pour voir l'aperçu
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Aperçu du cours</h3>
      </div>
      
      {/* Audio Player */}
      {lesson.audioUrl && (
        <div className="p-4 border-b">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Audio</h4>
          <AudioPlayer url={lesson.audioUrl} lessonId={lesson.id} />
        </div>
      )}

      {/* PDF Viewer */}
      {lesson.pdfUrls?.length > 0 && (
        <div className="p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">PDF</h4>
          <div className="h-96">
            <PDFViewer urls={lesson.pdfUrls} />
          </div>
        </div>
      )}
    </div>
  );
}