import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useBooks, useThemes } from '../../hooks/api';
import { SearchInput } from './search/SearchInput';
import { useSearch } from './search/useSearch';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';

export function BookManager() {
  const { register, handleSubmit, reset, setValue } = useForm();
  const [editingBook, setEditingBook] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const formRef = useRef(null);

  const { books, isLoading, error, createBook, updateBook, deleteBook } = useBooks();
  const { themes } = useThemes();
  const { searchTerm, setSearchTerm, filteredItems: filteredBooks } = useSearch(books);

  const onSubmit = async (data) => {
    try {
      // Convert empty parent_book_id to null to avoid UUID validation error
      const formattedData = {
        ...data,
        parent_book_id: data.parent_book_id || null,
        active_for_study_group: data.active_for_study_group === 'true'
      };

      if (editingBook) {
        await updateBook({ id: editingBook.id, data: formattedData });
        setSuccessMessage('Livre mis à jour avec succès');
        setEditingBook(null);
      } else {
        await createBook(formattedData);
        setSuccessMessage('Livre créé avec succès');
      }
      reset();
    } catch (error) {
      console.error('Error saving book:', error);
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setValue('name', book.name);
    setValue('description', book.description);
    setValue('themes', book.themes);
    setValue('parent_book_id', book.parent_book_id);
    setValue('author', book.author);
    setValue('image_url', book.image_url);
    setValue('active_for_study_group', book.active_for_study_group ? 'true' : 'false');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce livre ?')) {
      try {
        await deleteBook(id);
        setSuccessMessage('Livre supprimé avec succès');
      } catch (error) {
        console.error('Error deleting book:', error);
      }
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <AdminHeader title="Gérer les livres">
      <ErrorMessage error={error} />
      <SuccessMessage message={successMessage} />
      
      <SearchInput 
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Rechercher un livre..."
      />
      
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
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
          <label htmlFor="image_url" className="block text-sm font-medium text-gray-700">
            URL de l'image (optionnel)
          </label>
          <input
            type="url"
            id="image_url"
            {...register('image_url')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="https://example.com/image.jpg"
          />
          <p className="mt-1 text-sm text-gray-500">L'image apparaîtra en arrière-plan de la carte du livre</p>
        </div>

        <div>
          <label htmlFor="author" className="block text-sm font-medium text-gray-700">
            Auteur
          </label>
          <input
            type="text"
            id="author"
            {...register('author')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Thèmes
          </label>
          <select
            multiple
            {...register('themes')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            {themes?.map(theme => (
              <option key={theme.id} value={theme.id}>
                {theme.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="parent_book_id" className="block text-sm font-medium text-gray-700">
            Livre parent (optionnel)
          </label>
          <select
            id="parent_book_id"
            {...register('parent_book_id')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">Aucun</option>
            {books?.map(book => (
              <option key={book.id} value={book.id}>
                {book.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="active_for_study_group" className="block text-sm font-medium text-gray-700">
            Disponible pour les groupes d'étude
          </label>
          <select
            id="active_for_study_group"
            {...register('active_for_study_group')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="false">Non - Ce livre n'apparaîtra pas dans la création de groupes</option>
            <option value="true">Oui - Ce livre sera disponible pour créer des groupes d'étude</option>
          </select>
          <p className="mt-1 text-sm text-gray-500">
            Seuls les livres activés apparaîtront dans la liste lors de la création d'un groupe d'étude
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {editingBook ? 'Mettre à jour' : 'Ajouter'}
          </button>

          {editingBook && (
            <button
              type="button"
              onClick={() => {
                setEditingBook(null);
                reset();
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-900">Livres existants</h4>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks?.map((book) => (
            <div key={book.id} className="relative rounded-lg border border-gray-200 p-4">
              {book.image_url && (
                <div className="absolute inset-0 rounded-lg overflow-hidden opacity-10">
                  <img 
                    src={book.image_url} 
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="relative">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-gray-900">{book.name}</h3>
                  {book.active_for_study_group && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      Groupe d'étude
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-500">{book.description}</p>
                {book.author && (
                  <p className="text-sm text-gray-500">Par {book.author}</p>
                )}
                <p className="text-sm text-gray-400">ID: {book.id}</p>
                {book.themes?.length > 0 && (
                  <p className="text-sm text-gray-500">
                    Thèmes: {book.themes.map(themeId => 
                      themes?.find(t => t.id === themeId)?.name
                    ).join(', ')}
                  </p>
                )}
                {book.parent_book_id && (
                  <p className="text-sm text-gray-500">
                    Parent: {books.find(b => b.id === book.parent_book_id)?.name}
                  </p>
                )}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => handleEdit(book)}
                    className="text-sm text-blue-600 hover:text-blue-900"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(book.id)}
                    className="text-sm text-red-600 hover:text-red-900"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminHeader>
  );
}