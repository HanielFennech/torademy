import React from 'react';
import { LoadingSpinner } from '../admin/common/LoadingSpinner';

export function TextSearchResults({ results, isLoading, onSelect }) {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!results) {
    return (
      <div className="text-gray-500 text-center py-8">
        Entrez votre recherche ci-dessus
      </div>
    );
  }

  if (results.hits.length === 0) {
    return (
      <div className="text-gray-500 text-center py-8">
        Aucun résultat trouvé
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="font-medium">
          {results.total} résultat{results.total > 1 ? 's' : ''}
        </h3>
      </div>
      <div className="divide-y">
        {results.hits.map((hit, index) => (
          <button
            key={index}
            onClick={() => onSelect(hit.ref)}
            className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
          >
            <p className="font-medium text-gray-900">{hit.ref}</p>
            <p className="mt-1 text-sm text-gray-500">{hit.snippet}</p>
          </button>
        ))}
      </div>
    </div>
  );
}