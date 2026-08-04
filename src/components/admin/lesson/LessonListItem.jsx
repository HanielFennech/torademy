import React from 'react';

export function LessonListItem({ lesson, book, onEdit, onDelete, onPreview }) {
  return (
    <li className="py-4 flex justify-between items-center">
      <div>
        <p className="text-sm font-medium text-gray-900">{lesson.name}</p>
        <p className="text-sm text-gray-500">{lesson.description}</p>
        {lesson.author && (
          <p className="text-sm text-gray-500">Par {lesson.author}</p>
        )}
        <p className="text-sm text-gray-400">ID: {lesson.id}</p>
        <p className="text-sm text-gray-500">
          Ordre: {lesson.order}
        </p>
        <p className="text-sm text-gray-500">
          Livre: {book?.name}
        </p>
      </div>
      <div className="flex items-center space-x-4">
        <button
          onClick={() => onPreview(lesson)}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          Aperçu
        </button>
        <button
          onClick={() => onEdit(lesson)}
          className="text-sm text-blue-600 hover:text-blue-900"
        >
          Modifier
        </button>
        <button
          onClick={() => onDelete(lesson.id)}
          className="text-sm text-red-600 hover:text-red-900"
        >
          Supprimer
        </button>
      </div>
    </li>
  );
}