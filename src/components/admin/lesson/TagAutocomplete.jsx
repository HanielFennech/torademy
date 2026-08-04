import React, { useState, useRef, useEffect } from 'react';
import { TagIcon, XMarkIcon } from '@heroicons/react/24/outline';

export function TagAutocomplete({ value, onChange, availableTags = [] }) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Parse current tags from value
  const currentTags = value ? value.split(',').map(tag => tag.trim()).filter(Boolean) : [];

  // Update input value when value prop changes
  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  // Filter suggestions based on input
  useEffect(() => {
    // Get the current tag being typed (after the last comma)
    const parts = inputValue.split(',');
    const currentTag = parts[parts.length - 1].trim().toLowerCase();

    // If no input at all, show all available tags not already selected
    if (!currentTag) {
      const filtered = availableTags.filter(tag => {
        const tagLower = tag.toLowerCase();
        return !currentTags.some(existing => existing.toLowerCase() === tagLower);
      });
      setSuggestions(filtered.slice(0, 50)); // Limit to 50 for performance
      setSelectedIndex(-1);
      return;
    }

    // Filter available tags that match and aren't already selected
    const filtered = availableTags.filter(tag => {
      const tagLower = tag.toLowerCase();
      return tagLower.includes(currentTag) &&
             !currentTags.some(existing => existing.toLowerCase() === tagLower);
    });

    setSuggestions(filtered);
    setSelectedIndex(-1);
  }, [inputValue, availableTags, currentTags]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
    setShowSuggestions(true);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          selectSuggestion(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
      case 'Tab':
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          e.preventDefault();
          selectSuggestion(suggestions[selectedIndex]);
        }
        break;
    }
  };

  const selectSuggestion = (tag) => {
    const parts = inputValue.split(',');
    parts[parts.length - 1] = ` ${tag}`;
    const newValue = parts.join(',');
    
    setInputValue(newValue);
    onChange(newValue);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    
    // Focus back to input
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        // Move cursor to end
        const length = newValue.length;
        inputRef.current.setSelectionRange(length, length);
      }
    }, 0);
  };

  const removeTag = (tagToRemove) => {
    const newTags = currentTags.filter(tag => tag !== tagToRemove);
    const newValue = newTags.join(', ');
    setInputValue(newValue);
    onChange(newValue);
  };

  const addTag = (tag) => {
    const newTags = [...currentTags, tag];
    const newValue = newTags.join(', ');
    setInputValue(newValue);
    onChange(newValue);
  };

  return (
    <div className="relative">
      {/* Current tags display */}
      {currentTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {currentTags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200"
            >
              <TagIcon className="h-3 w-3 mr-1" />
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-1 hover:text-blue-600"
                title={`Supprimer le tag "${tag}"`}
              >
                <XMarkIcon className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input field */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            // Delay hiding suggestions to allow clicking
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          placeholder="Tapez pour rechercher des tags ou entrez de nouveaux tags séparés par des virgules"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        />

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-96 overflow-auto"
          >
            <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 text-xs text-gray-700 border-b border-gray-200 font-medium">
              {suggestions.length} tag{suggestions.length > 1 ? 's' : ''} disponible{suggestions.length > 1 ? 's' : ''}
              {inputValue.split(',')[inputValue.split(',').length - 1].trim() &&
                ` · Recherche: "${inputValue.split(',')[inputValue.split(',').length - 1].trim()}"`}
            </div>
            {suggestions.map((tag, index) => (
              <button
                key={tag}
                type="button"
                onClick={() => selectSuggestion(tag)}
                className={`w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors ${
                  index === selectedIndex ? 'bg-blue-50 text-blue-900' : ''
                }`}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="flex items-center">
                  <TagIcon className="h-4 w-4 mr-2 text-gray-400" />
                  <span className="font-medium">{tag}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick add popular tags */}
      {availableTags.length > 0 && currentTags.length === 0 && (
        <div className="mt-2">
          <p className="text-sm text-gray-600 mb-2">Tags populaires :</p>
          <div className="flex flex-wrap gap-1">
            {availableTags.slice(0, 8).map(tag => (
              <button
                type="button"
                onClick={() => addTag(tag)}
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer border border-gray-300"
                title={`Ajouter "${tag}"`}
              >
                <TagIcon className="h-3 w-3 mr-1" />
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Help text */}
      <div className="mt-2 text-xs text-gray-500">
        <p>💡 Utilisez les flèches ↑↓ pour naviguer, Entrée ou Tab pour sélectionner</p>
        <p>🏷️ Tapez pour rechercher dans les tags existants ou créer de nouveaux tags</p>
      </div>
    </div>
  );
}