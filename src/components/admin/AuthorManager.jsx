import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthors } from '../../hooks/api';
import { SearchInput } from './search/SearchInput';
import { useSearch } from './search/useSearch';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';

export function AuthorManager() {
  const { register, handleSubmit, reset, setValue } = useForm();
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const formRef = useRef(null);

  const { authors, isLoading, error, createAuthor, updateAuthor, deleteAuthor } = useAuthors();
  const { searchTerm, setSearchTerm, filteredItems: filteredAuthors } = useSearch(authors);

  const onSubmit = async (data) => {
    try {
      if (editingAuthor) {
        await updateAuthor({ id: editingAuthor.id, data });
        setSuccessMessage('Auteur mis à jour avec succès');
        setEditingAuthor(null);
      } else {
        await createAuthor(data);
        setSuccessMessage('Auteur créé avec succès');
      }
      reset();
    } catch (error) {
      console.error('Error saving author:', error);
    }
  };

  const handleEdit = (author) => {
    setEditingAuthor(author);
    setValue('name', author.name);
    setValue('description', author.description);
    setValue('photo_url', author.photo_url);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet auteur ?')) {
      try {
        await deleteAuthor(id);
        setSuccessMessage('Auteur supprimé avec succès');
      } catch (error) {
        console.error('Error deleting author:', error);
      }
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <AdminHeader title="Gérer les auteurs">
      <ErrorMessage error={error} />
      <SuccessMessage message={successMessage} />
      
      <SearchInput 
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Rechercher un auteur..."
      />
      
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nom</label>
          <input
            type="text"
            {...register('name', { required: true })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Photo URL</label>
          <input
            type="url"
            {...register('photo_url')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            {editingAuthor ? 'Mettre à jour' : 'Ajouter'}
          </button>

          {editingAuthor && (
            <button
              type="button"
              onClick={() => {
                setEditingAuthor(null);
                reset();
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-900">Auteurs existants</h4>
        <ul className="mt-3 divide-y divide-gray-200">
          {filteredAuthors?.map((author) => (
            <li key={author.id} className="py-4 flex justify-between items-center">
              <div className="flex gap-4">
                {author.photo_url && (
                  <img 
                    src={author.photo_url} 
                    alt={author.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="text-sm font-medium text-gray-900">{author.name}</p>
                  <p className="text-sm text-gray-500">{author.description}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleEdit(author)}
                  className="text-sm text-blue-600 hover:text-blue-900"
                >
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(author.id)}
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