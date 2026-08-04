import React, { useState, useEffect } from 'react';
import { sefariaClient } from '../../../lib/api/sefaria/client';

export function SefariaTextViewer({ url }) {
  const [text, setText] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;

    const fetchSefariaText = async () => {
      try {
        setLoading(true);
        setError(null);

        // Handle different Sefaria URL formats
        let ref;
        if (url.includes('/sheets/')) {
          // For sheet URLs, just show a message to view on Sefaria
          throw new Error("Les feuilles d'étude Sefaria doivent être consultées directement sur leur site.");
        } else {
          // Extract reference for regular text URLs
          // Remove any query parameters first
          const cleanUrl = url.split('?')[0];
          const match = cleanUrl.match(/\/([^\/]+?)(?:\.(\d+))?$/);
          
          if (!match) {
            throw new Error("L'URL Sefaria n'est pas dans un format valide.");
          }

          const [, book, chapter] = match;
          ref = chapter ? `${book}.${chapter}` : book;
        }

        // Get only Hebrew text by specifying lang=he
        const textData = await sefariaClient.getText(ref, 'he');
        setText(textData);
      } catch (error) {
        console.error('Erreur lors de la récupération du texte Sefaria:', error);
        setError(error.message || "Une erreur s'est produite lors du chargement du texte.");
      } finally {
        setLoading(false);
      }
    };

    fetchSefariaText();
  }, [url]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Chargement du texte...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 max-w-lg">
          <p>{error}</p>
          <p className="mt-2 text-sm">
            Vous pouvez consulter le texte directement sur{' '}
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Sefaria
            </a>
          </p>
        </div>
      </div>
    );
  }

  if (!text) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        Aucun texte disponible
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-6 w-full">
      {/* Hebrew text only */}
      {text.he && (
        <div className="prose max-w-none" dir="rtl">
          <div 
            className="text-2xl font-serif leading-loose"
            dangerouslySetInnerHTML={{ __html: text.he }}
          />
        </div>
      )}
    </div>
  );
}