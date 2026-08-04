import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useThemes } from '../../hooks/api';
import { SearchInput } from './search/SearchInput';
import { useSearch } from './search/useSearch';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';

export function ThemeManager() {
  const { register, handleSubmit, reset, setValue } = useForm();
  const [editingTheme, setEditingTheme] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const formRef = useRef(null);

  const { themes, isLoading, error, createTheme, updateTheme, deleteTheme } = useThemes();
  const { searchTerm, setSearchTerm, filteredItems: filteredThemes } = useSearch(themes);

  const onSubmit = async (data) => {
    try {
      const formattedData = {
        ...data,
        order: data.order ? parseInt(data.order, 10) : null,
        is_hidden: data.is_hidden === 'true'
      };

      if (editingTheme) {
        await updateTheme({ id: editingTheme.id, data: formattedData });
        setSuccessMessage('Thème mis à jour avec succès');
        setEditingTheme(null);
      } else {
        await createTheme(formattedData);
        setSuccessMessage('Thème créé avec succès');
      }
      reset();
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const handleEdit = (theme) => {
    setEditingTheme(theme);
    setValue('name', theme.name);
    setValue('description', theme.description);
    setValue('image_url', theme.image_url);
    setValue('order', theme.order);
    setValue('is_hidden', theme.is_hidden ? 'true' : 'false');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce thème ?')) {
      try {
        await deleteTheme(id);
        setSuccessMessage('Thème supprimé avec succès');
      } catch (error) {
        console.error('Error deleting theme:', error);
      }
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <AdminHeader title="Gérer les thèmes">
      <ErrorMessage error={error} />
      <SuccessMessage message={successMessage} />
      
      <SearchInput 
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Rechercher un thème..."
      />
      
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nom</label>
          <input
            type="text"
            {...register('name', { required: true })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">URL de l'image</label>
          <input
            type="url"
            {...register('image_url')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="https://example.com/image.jpg"
          />
          <p className="mt-1 text-sm text-gray-500">L'image apparaîtra en arrière-plan de la carte du thème</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Ordre d'affichage (optionnel)</label>
          <input
            type="number"
            {...register('order')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Laisser vide pour l'ordre alphabétique"
          />
          <p className="mt-1 text-sm text-gray-500">Les thèmes avec un ordre apparaissent en premier, triés du plus petit au plus grand nombre</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Visibilité</label>
          <select
            {...register('is_hidden')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="false">Visible</option>
            <option value="true">Caché</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {editingTheme ? 'Mettre à jour' : 'Ajouter'}
          </button>

          {editingTheme && (
            <button
              type="button"
              onClick={() => {
                setEditingTheme(null);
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
        <h4 className="text-sm font-medium text-gray-900">Thèmes existants</h4>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredThemes?.map((theme) => (
            <div key={theme.id} className="relative rounded-lg border border-gray-200 p-4">
              {theme.image_url && (
                <div className="absolute inset-0 rounded-lg overflow-hidden opacity-10">
                  <img 
                    src={theme.image_url} 
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="relative">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-gray-900">{theme.name}</h3>
                  {theme.is_hidden && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                      Caché
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-500">{theme.description}</p>
                {theme.order !== null && (
                  <p className="mt-1 text-sm text-gray-400">Ordre: {theme.order}</p>
                )}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => handleEdit(theme)}
                    className="text-sm text-blue-600 hover:text-blue-900"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(theme.id)}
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