import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLessonTags } from '../../hooks/api/useLessonTags';
import { motion } from 'framer-motion';
import { TagIcon } from '@heroicons/react/24/outline';

export function TagSelector() {
  const navigate = useNavigate();
  const { tags, isLoading } = useLessonTags();

  if (isLoading) {
    return <div className="text-center py-4">Chargement des tags...</div>;
  }

  if (!tags || tags.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-6 flex items-center">
        <TagIcon className="h-6 w-6 mr-2" />
        Explorer par tags
      </h2>
      
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <motion.button
            key={tag}
            onClick={() => navigate(`/tag/${encodeURIComponent(tag)}`)}
            className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <TagIcon className="h-4 w-4 mr-1" />
            {tag}
          </motion.button>
        ))}
      </div>
    </div>
  );
}