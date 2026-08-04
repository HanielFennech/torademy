import React from 'react';
import { LessonListItem } from './LessonListItem';

export function LessonList({ lessons, books, onEdit, onDelete, onPreview }) {
  return (
    <ul className="mt-3 divide-y divide-gray-200">
      {lessons?.map((lesson) => (
        <LessonListItem
          key={lesson.id}
          lesson={lesson}
          book={books?.find(b => b.id === lesson.bookId)}
          onEdit={onEdit}
          onDelete={onDelete}
          onPreview={onPreview}
        />
      ))}
    </ul>
  );
}