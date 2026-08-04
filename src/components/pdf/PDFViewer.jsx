import React, { useState } from 'react';
import { PDFJSRenderer } from './PDFJSRenderer';
import { getMediaUrl } from '../../utils/mediaUtils';

export function PDFViewer({ urls }) {
  const [currentPdfIndex, setCurrentPdfIndex] = useState(0);

  const currentUrl = urls?.[currentPdfIndex];
  if (!currentUrl) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        Pas de PDF disponible
      </div>
    );
  }

  const isSefaria = currentUrl.includes('sefaria.org');
  const resolvedUrl = isSefaria ? currentUrl : getMediaUrl(currentUrl);

  return (
    <div className="h-full flex flex-col w-full bg-gray-50">

      {/* Tabs multi-documents */}
      {urls?.length > 1 && (
        <div className="bg-white border-b p-2 flex gap-2 overflow-x-auto">
          {urls.map((url, index) => (
            <button
              key={url}
              onClick={() => setCurrentPdfIndex(index)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium ${
                index === currentPdfIndex
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              Document {index + 1}
            </button>
          ))}
        </div>
      )}

      <div className="flex-grow overflow-auto">
        {isSefaria ? (
          <iframe
            src={resolvedUrl}
            className="w-full h-full border-0"
            title="Sefaria viewer"
          />
        ) : (
          // clé cruciale : reset renderer quand on change de PDF
          <PDFJSRenderer key={resolvedUrl} url={resolvedUrl} />
        )}
      </div>
    </div>
  );
}