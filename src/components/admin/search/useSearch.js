import { useState, useMemo } from 'react';

export function useSearch(items, searchKeys = ['name', 'description']) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim() || !items) return items;

    const searchLower = searchTerm.toLowerCase();
    return items.filter(item => 
      searchKeys.some(key => 
        item[key]?.toString().toLowerCase().includes(searchLower)
      )
    );
  }, [items, searchTerm, searchKeys]);

  return {
    searchTerm,
    setSearchTerm,
    filteredItems
  };
}