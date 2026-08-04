import React from 'react';
import { LoadingSpinner } from '../admin/common/LoadingSpinner';

export function TextPreview({ text, isLoading }) {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!text) {
    return (
      <div className="text-gray-500 text-center py-8">
        Sélectionnez un texte pour le visualiser
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="font-medium">{text.ref}</h3>
      </div>
      <div className="p-4 space-y-4">
        {text.he && (
          <div className="text-right" dir="rtl">
            <p className="font-serif text-lg">{text.he}</p>
          </div>
        )}
        {text.text && (
          <div>
            <p className="text-gray-700">{text.text}</p>
          </div>
        )}
      </div>
    </div>
  );
}