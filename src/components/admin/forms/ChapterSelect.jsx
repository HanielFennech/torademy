import React from 'react';
import { FormField } from './FormField';
import { useChapters } from '../../../hooks/api';

export function ChapterSelect({ register, selectedBookId }) {
  const { chapters, isLoading } = useChapters(selectedBookId);

  return (
    <FormField
      label="Chapitre (optionnel)"
      id="chapter_id"
      type="select"
      register={register}
    >
      <option value="">Directement dans le livre</option>
      {!isLoading && chapters?.map(chapter => (
        <option key={chapter.id} value={chapter.id}>
          {chapter.name}
        </option>
      ))}
    </FormField>
  );
}