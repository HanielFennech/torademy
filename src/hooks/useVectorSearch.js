import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase/client';

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "l", "d",
  "et", "ou", "mais", "car", "donc", "or", "ni",
  "à", "au", "aux", "en", "dans", "sur", "sous", "vers", "par", "pour", "avec", "sans",
  "ce", "ces", "cet", "cette", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
  "je", "tu", "il", "elle", "nous", "vous", "ils", "elles",
  "me", "te", "se", "lui", "leur", "y",
  "qui", "que", "quoi", "dont", "où",
  "est", "sont", "ai", "as", "a", "ont", "été", "avoir", "être",
  "si", "ne", "pas", "plus", "très", "tout", "tous", "toute", "toutes",
  "al", "el", "ha", "ve", "be", "le", "me", "mi", "ba", "la",
]);

const cleanQuery = (query) => {
  if (!query) return '';

  return query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)
    .filter(word => word.length > 2 && !STOPWORDS.has(word))
    .join(' ')
    .trim();
};

export function useVectorSearch() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const searchLessons = useCallback(async (query, options = {}) => {
    if (!query || query.trim().length === 0) {
      setResults([]);
      return [];
    }

    setIsSearching(true);
    setError(null);

    try {
      const { matchCount = 20, similarityThreshold = 0.3 } = options;

      const cleanedQuery = cleanQuery(query);

      if (!cleanedQuery) {
        setResults([]);
        return [];
      }

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      const apiUrl = `${supabaseUrl}/functions/v1/ai-search-free`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: cleanedQuery,
          matchCount,
          similarityThreshold,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Search failed');
      }

      const data = await response.json();
      const searchResults = data.results || [];

      setResults(searchResults);
      return searchResults;
    } catch (err) {
      console.error('Vector search error:', err);
      setError(err.message || 'An error occurred during search');
      setResults([]);
      return [];
    } finally {
      setIsSearching(false);
    }
  }, []);

  const generateEmbeddings = async (lessonIds = null, batchSize = 10) => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      const apiUrl = `${supabaseUrl}/functions/v1/generate-embeddings-free`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonIds,
          batchSize,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Embedding generation failed');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      console.error('Embedding generation error:', err);
      throw err;
    }
  };

  return {
    searchLessons,
    generateEmbeddings,
    isSearching,
    results,
    error,
  };
}
