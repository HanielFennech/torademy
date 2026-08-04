import React from 'react';
import { SparklesIcon } from '@heroicons/react/24/outline';

export function AISearchResult({ result, onClick }) {
  const { lesson, book, score } = result;

  return (
    <button
      onClick={() => onClick(lesson)}
      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          {lesson?.image_url ? (
            <img
              src={lesson.image_url}
              alt={lesson.name}
              className="w-12 h-12 rounded-lg object-cover shadow-sm"
            />
          ) : (
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <SparklesIcon className="h-6 w-6 text-blue-600" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-gray-900">{lesson.name}</div>
          {lesson.description && (
            <div className="text-sm text-gray-500 mt-1 line-clamp-2">{lesson.description}</div>
          )}
          {book && (
            <div className="text-xs text-gray-400 mt-1">
              {book.name}
            </div>
          )}
          <div className="flex items-center mt-1">
            <div className="h-2 bg-gray-200 rounded-full w-16">
              <div
                className="h-2 bg-blue-500 rounded-full"
                style={{ width: `${Math.min(100, score * 5)}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-400 ml-2">Pertinence</span>
          </div>
        </div>
      </div>
    </button>
  );
}