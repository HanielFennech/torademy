import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooks } from '../../hooks/api';
import { MagnifyingGlassIcon, BookOpenIcon } from '@heroicons/react/24/outline';

export function BookSearch() {
  const navigate = useNavigate();
  const { books = [] } = useBooks();
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredBooks = React.useMemo(() => {
    if (!searchTerm.trim() || searchTerm.length < 2) return [];

    const searchTermLower = searchTerm.toLowerCase();
    const results = [];
    const seen = new Set();

    // Helper to check if a book has only sub-books and no lessons
    const hasOnlySubBooks = (bookId) => {
      const children = books.filter(b => b.parent_book_id === bookId);
      return children.length > 0;
    };

    // Helper to get all child books
    const getChildBooks = (parentId) => {
      return books.filter(b => b.parent_book_id === parentId);
    };

    for (const book of books) {
      if (seen.has(book.id)) continue;

      const matchesSearch = book.name.toLowerCase().includes(searchTermLower);
      
      if (matchesSearch) {
        seen.add(book.id);

        // If book has only sub-books, add its children instead
        if (hasOnlySubBooks(book.id)) {
          const children = getChildBooks(book.id);
          for (const child of children) {
            if (!seen.has(child.id)) {
              results.push({
                ...child,
                parentName: book.name
              });
              seen.add(child.id);
            }
          }
        } else {
          results.push(book);
        }
      }
    }

    return results.slice(0, 10);
  }, [books, searchTerm]);

  const handleBookSelect = (book) => {
    setSearchTerm('');
    setShowDropdown(false);
    navigate(`/book/${book.slug || book.id}`);
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="Rechercher un livre..."
          className="w-full pl-10 pr-4 py-3 text-lg border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          <BookOpenIcon className="h-6 w-6 text-gray-400" />
        </div>
      </div>

      {showDropdown && filteredBooks.length > 0 && (
        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-96 overflow-auto">
          {filteredBooks.map(book => (
            <button
              key={book.id}
              onClick={() => handleBookSelect(book)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0"
            >
              <div className="flex items-start gap-3">
                {book.image_url ? (
                  <img
                    src={book.image_url}
                    alt={book.name}
                    className="w-12 h-12 rounded-lg object-cover shadow-sm flex-shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpenIcon className="h-6 w-6 text-blue-600" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium">
                    {book.parentName && (
                      <span className="text-gray-500">{book.parentName} › </span>
                    )}
                    {book.name}
                  </div>
                  {book.description && (
                    <div className="text-sm text-gray-500 mt-1">{book.description}</div>
                  )}
                  {book.author && (
                    <div className="text-sm text-gray-400 mt-1">Par {book.author}</div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}