import React, { useState } from 'react';
import { useAuth } from '../../lib/auth/AuthContext';
import { motion } from 'framer-motion';
import { 
  BookmarkIcon, 
  TrashIcon, 
  PlayIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

export function UserBookmarks() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);

  // Charger les favoris depuis localStorage
  React.useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`bookmarks_${user.id}`);
      if (saved) {
        try {
          setBookmarks(JSON.parse(saved));
        } catch (error) {
          console.error('Error loading bookmarks:', error);
        }
      }
    }
  }, [user]);

  const removeBookmark = (lessonId) => {
    const newBookmarks = bookmarks.filter(b => b.id !== lessonId);
    setBookmarks(newBookmarks);
    localStorage.setItem(`bookmarks_${user.id}`, JSON.stringify(newBookmarks));
  };

  const handleLessonClick = (lesson) => {
    navigate(`/lesson/${lesson.slug || lesson.id}`);
  };

  if (!user || bookmarks.length === 0) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <BookmarkIcon className="h-6 w-6 mr-2" />
        Mes favoris
        <span className="ml-2 bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full">
          {bookmarks.length}
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {bookmarks.map((lesson, index) => (
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-start gap-3">
              {lesson.image_url ? (
                <img
                  src={lesson.image_url}
                  alt={lesson.name}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpenIcon className="h-6 w-6 text-blue-600" />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {lesson.name}
                </h3>
                <p className="text-sm text-gray-600 truncate">
                  {lesson.bookName}
                </p>
                
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => handleLessonClick(lesson)}
                    className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100"
                  >
                    <PlayIcon className="h-4 w-4" />
                    Étudier
                  </button>
                  
                  <button
                    onClick={() => removeBookmark(lesson.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                    title="Retirer des favoris"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}