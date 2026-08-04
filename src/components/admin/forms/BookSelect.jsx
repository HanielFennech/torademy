import React from 'react';
import { FormField } from './FormField';

export function BookSelect({ register, books, required = false }) {
  return (
    <FormField
      label="Livre"
      id="book_id"
      type="select"
      register={register}
      required={required}
    >
      <option value="">Sélectionner un livre</option>
      {books?.map(book => (
        <option key={book.id} value={book.id}>
          {book.name}
        </option>
      ))}
    </FormField>
  );
}