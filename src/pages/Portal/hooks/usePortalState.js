import { useState } from 'react';
import { useBooks, useThemes } from '../../../hooks/api';
import { useBookSearch } from '../../../hooks/useBookSearch';

export function usePortalState() {
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isStudyGroupModalOpen, setIsStudyGroupModalOpen] = useState(false);

  const { themes } = useThemes();
  const { books } = useBooks();
  const filteredBooks = useBookSearch(books, searchTerm, null);

  const handleLessonSelect = (selection) => {
    if (selection.type === 'book') {
      setSelectedBook(selection.data);
      setSelectedLesson(null);
    } else if (selection.type === 'lesson') {
      setSelectedLesson(selection.data);
    }
  };

  const handleBack = () => {
    if (selectedLesson) {
      setSelectedLesson(null);
    } else if (selectedBook) {
      setSelectedBook(null);
    }
  };

  return {
    selectedBook,
    selectedLesson,
    searchTerm,
    isStudyGroupModalOpen,
    themes,
    filteredBooks,
    setSearchTerm,
    setIsStudyGroupModalOpen,
    handleLessonSelect,
    handleBack,
    setSelectedBook
  };
}