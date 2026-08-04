import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useBooks } from '../../hooks/api';
import { useChapters } from '../../hooks/api/useChapters';
import { SearchInput } from './search/SearchInput';
import { useSearch } from './search/useSearch';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';

export function ChapterManager() {
  const { register, handleSubmit, reset, setValue, watch } = useForm();
  const [editingChapter, setEditingChapter] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const selectedBookId = watch('book_id');
  const formRef = useRef(null);

  const { books } = useBooks();
  const { chapters, isLoading, error, createChapter, updateChapter, deleteChapter } = useChapters(selectedBookId);
  const { searchTerm, setSearchTerm, filteredItems: filteredChapters } = useSearch(chapters);

  const onSubmit = async (data) => {
    try {
      const formattedData = {
        ...data,
        order: parseInt(data.order, 10)
      };

      if (editingChapter) {
        await updateChapter({ id: editingChapter.id, data: formattedData });
        setSuccessMessage('Chapitre mis à jour avec succès');
        setEditingChapter(null);
      } else {
        await createChapter(formattedData);
        setSuccessMessage('Chapitre créé avec succès');
      }
      reset();
    } catch (error) {
      console.error('Error saving chapter:', error);
    }
  };

  const handleEdit = (chapter) => {
    setEditingChapter(chapter);
    setValue('book_id', chapter.book_id);
    setValue('name', chapter.name);
    setValue('description', chapter.description);
    setValue('order', chapter.order);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce chapitre ?')) {
      try {
        await deleteChapter(id);
        setSuccessMessage('Chapitre supprimé avec succès');
      } catch (error) {
        console.error('Error deleting chapter:', error);
      }
    }
  };

  if (isLoading && selectedBookId) {
    return <LoadingSpinner />;
  }

  return (
    <AdminHeader title="Gérer les chapitres">
      <ErrorMessage error={error} />
      <SuccessMessage message={successMessage} />
      
      <SearchInput 
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Rechercher un chapitre..."
      />
      
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <div>
          <label htmlFor="book_id" className="block text-sm font-medium text-gray-700">
            Livre
          </label>
          <select
            id="book_id"
            {...register('book_id', { required: true })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">Sélectionner un livre</option>
            {books?.map(book => (
              <option key={book.id} value={book.id}>
                {book.name}
              </option>
            ))}
          </select>
        </div>

        {selectedBookId && (
          <>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Nom
              </label>
              <input
                type="text"
                id="name"
                {...register('name', { required: true })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                {...register('description')}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="order" className="block text-sm font-medium text-gray-700">
                Ordre
              </label>
              <input
                type="number"
                id="order"
                {...register('order', { required: true })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                {editingChapter ? 'Mettre à jour' : 'Ajouter'}
              </button>

              {editingChapter && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingChapter(null);
                    reset();
                  }}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Annuler
                </button>
              )}
            </div>
          </>
        )}
      </form>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-900">Chapitres existants</h4>
        <ul className="mt-3 divide-y divide-gray-200">
          {filteredChapters?.map((chapter) => (
            <li key={chapter.id} className="py-4 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-900">{chapter.name}</p>
                <p className="text-sm text-gray-500">{chapter.description}</p>
                <p className="text-sm text-gray-400">ID: {chapter.id}</p>
                <p className="text-sm text-gray-500">
                  Ordre: {chapter.order}
                </p>
                <p className="text-sm text-gray-500">
                  Livre: {books?.find(b => b.id === chapter.book_id)?.name}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleEdit(chapter)}
                  className="text-sm text-blue-600 hover:text-blue-900"
                >
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(chapter.id)}
                  className="text-sm text-red-600 hover:text-red-900"
                >
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </AdminHeader>
  );
}