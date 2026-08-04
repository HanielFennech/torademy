import React, { useMemo } from 'react';
import { useGlobalAudio } from '../GlobalAudioPlayer';
import { LessonSummary } from '../LessonSummary';
import { LessonInfo } from './LessonInfo';

export function LessonSidebar({ lesson, onAudioStart, forceMobileOrder = false }) {
  const { playLesson } = useGlobalAudio();

  const hasAudio = !!lesson.audio_url;
  const hasSummary = !!lesson.summary;
  const pdfUrls = lesson.pdfUrls || lesson.pdf_urls || [];

  const isSefariaUrl = useMemo(() => {
    if (!pdfUrls.length) return false;
    return pdfUrls[0]?.includes('sefaria.org');
  }, [pdfUrls]);

  const handlePlay = (e) => {
    if (e) e.stopPropagation();
    playLesson({ title: lesson.name, url: lesson.audio_url, image: lesson.image_url, lessonId: lesson.id, shouldPlay: true });
    onAudioStart?.();
  };

  if (forceMobileOrder) {
    return (
      <div className="space-y-3 w-full">
        {hasAudio && (
          <button
            onClick={handlePlay}
            className="w-full p-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </div>
              <div className="text-left flex-1 min-w-0">
                <p className="font-semibold text-sm sm:text-base">Écouter le cours</p>
                <p className="text-xs opacity-90 line-clamp-1">{lesson.name}</p>
              </div>
            </div>
            <svg className="w-5 h-5 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
        {hasSummary && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 overflow-hidden">
            <div className="p-3 border-b bg-gradient-to-r from-blue-50 to-blue-100/50">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Résumé
              </h3>
            </div>
            <div className="p-3 sm:p-4"><LessonSummary summary={lesson.summary} /></div>
          </div>
        )}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 overflow-hidden">
          <div className="p-3 border-b bg-gradient-to-r from-gray-50 to-gray-100/50">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Informations
            </h3>
          </div>
          <div className="p-3 sm:p-4"><LessonInfo lesson={lesson} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 w-full">
      {hasAudio && (
        <button
          onClick={handlePlay}
          className="w-full p-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-3 group"
        >
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors flex-shrink-0">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
          <span className="font-semibold text-sm">Écouter le cours</span>
        </button>
      )}
      {hasSummary && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200/50 overflow-hidden">
          <div className="p-3 border-b bg-gradient-to-r from-blue-50 to-blue-100/50">
            <h3 className="text-sm font-semibold text-gray-900">Résumé</h3>
          </div>
          <div className="p-3"><LessonSummary summary={lesson.summary} /></div>
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200/50 overflow-hidden">
        <div className="p-3 border-b bg-gradient-to-r from-gray-50 to-gray-100/50">
          <h3 className="text-sm font-semibold text-gray-900">Informations</h3>
        </div>
        <div className="p-3"><LessonInfo lesson={lesson} /></div>
      </div>
    </div>
  );
}
