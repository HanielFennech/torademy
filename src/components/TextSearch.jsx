import React, { useState } from 'react';
import { SearchInput } from './admin/search/SearchInput';
import { TextSearchResults } from './search/TextSearchResults';
import { TextPreview } from './search/TextPreview';
import { sefariaClient } from '../lib/api/sefaria/index';

export function TextSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState(null);
  const [selectedText, setSelectedText] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    try {
      setIsLoading(true);
      setError(null);
      setResults(null);
      const data = await sefariaClient.searchText(searchTerm);
      setResults(data);
    } catch (error) {
      setError(error.message);
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSelect = async (ref) => {
    try {
      setIsLoading(true);
      setError(null);
      const text = await sefariaClient.getText(ref);
      setSelectedText(text);
    } catch (error) {
      setError(error.message);
      setSelectedText(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      handleSearch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className="flex-grow">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            onKeyPress={handleKeyPress}
            placeholder="Rechercher un texte..."
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={isLoading || !searchTerm.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? 'Recherche...' : 'Rechercher'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <TextSearchResults
          results={results}
          isLoading={isLoading}
          onSelect={handleTextSelect}
        />
        <TextPreview text={selectedText} isLoading={isLoading} />
      </div>
    </div>
  );
}