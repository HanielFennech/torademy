import React, { useMemo, useEffect, useRef } from 'react';
import { PDFViewer } from '../../pdf/PDFViewer';
import { LessonText } from '../LessonText';
import { SefariaTextViewer } from './SefariaTextViewer';

export function LessonMainContent({ lesson, onPdfOpen }) {
  const pdfUrls = lesson.pdf_urls || lesson.pdfUrls || [];
  const trackedRef = useRef(false);

  const isSefariaUrl = useMemo(() => {
    if (!pdfUrls.length) return false;
    return pdfUrls[0]?.includes('sefaria.org');
  }, [pdfUrls]);

  const hasPDF = pdfUrls.length > 0 && !isSefariaUrl;
  const hasText = !!lesson.text;

  useEffect(() => {
    if ((hasPDF || isSefariaUrl) && !trackedRef.current) {
      trackedRef.current = true;
      onPdfOpen?.();
    }
    // Only re-run if hasPDF/isSefariaUrl changes, NOT when onPdfOpen reference changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPDF, isSefariaUrl]);

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-gray-200/50 overflow-hidden w-full">
      <div className="flex-grow min-h-0 w-full overflow-auto">
        {isSefariaUrl ? (
          <SefariaTextViewer url={pdfUrls[0]} />
        ) : hasPDF ? (
          <div className="h-full">
            <PDFViewer urls={pdfUrls} />
          </div>
        ) : hasText ? (
          <div className="p-4 sm:p-6">
            <LessonText text={lesson.text} />
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500 p-8">
            <div className="text-center">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-sm">Contenu non disponible</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
