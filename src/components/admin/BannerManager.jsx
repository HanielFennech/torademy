import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';
import { format } from 'date-fns';

export function BannerManager() {
  const { register, handleSubmit, reset, watch } = useForm();
  const [editingBanner, setEditingBanner] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const queryClient = useQueryClient();

  const contentValue = watch('content', '');

  // Détecter si le contenu est une URL d'image
  const isImageUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    return /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url) || 
           url.startsWith('data:image/') ||
           url.includes('images.') ||
           url.includes('img.');
  };

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('start_date', { ascending: false });
      
      if (error) throw error;
      return data || [];
    }
  });

  const createBanner = useMutation({
    mutationFn: async (data) => {
      const { error } = await supabase
        .from('banners')
        .insert([data]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['banners']);
      setSuccessMessage('Bannière créée avec succès');
      reset();
    }
  });

  const updateBanner = useMutation({
    mutationFn: async ({ id, data }) => {
      const { error } = await supabase
        .from('banners')
        .update(data)
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['banners']);
      setSuccessMessage('Bannière mise à jour avec succès');
      setEditingBanner(null);
      reset();
    }
  });

  const deleteBanner = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase
        .from('banners')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['banners']);
      setSuccessMessage('Bannière supprimée avec succès');
    }
  });

  const onSubmit = async (data) => {
    try {
      const formattedData = {
        ...data,
        start_date: new Date(data.start_date).toISOString(),
        end_date: new Date(data.end_date).toISOString(),
        is_active: data.is_active === 'true'
      };

      if (editingBanner) {
        await updateBanner.mutateAsync({ id: editingBanner.id, data: formattedData });
      } else {
        await createBanner.mutateAsync(formattedData);
      }
    } catch (error) {
      console.error('Error saving banner:', error);
    }
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    reset({
      title: banner.title,
      content: banner.content,
      link_url: banner.link_url,
      start_date: format(new Date(banner.start_date), 'yyyy-MM-dd'),
      end_date: format(new Date(banner.end_date), 'yyyy-MM-dd'),
      is_active: banner.is_active.toString()
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette bannière ?')) {
      try {
        await deleteBanner.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting banner:', error);
      }
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <AdminHeader title="Gérer les bannières publicitaires">
      <SuccessMessage message={successMessage} />

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Titre</label>
          <input
            type="text"
            {...register('title', { required: true })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Contenu (Texte ou URL d'image)
          </label>
          <textarea
            {...register('content', { required: true })}
            rows={4}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            placeholder="Entrez votre texte ou l'URL d'une image (ex: https://example.com/image.jpg)"
          />
          <p className="mt-1 text-sm text-gray-500">
            {isImageUrl(contentValue) 
              ? "🖼️ Détecté comme image - sera affiché comme bannière image"
              : "📝 Détecté comme texte - sera affiché avec une belle typographie"
            }
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">URL du lien (optionnel)</label>
          <input
            type="url"
            {...register('link_url')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            placeholder="https://example.com"
          />
          <p className="mt-1 text-sm text-gray-500">
            Si renseigné, la bannière sera cliquable
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Date de début</label>
            <input
              type="date"
              {...register('start_date', { required: true })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Date de fin</label>
            <input
              type="date"
              {...register('end_date', { required: true })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Statut</label>
          <select
            {...register('is_active')}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="true">Actif</option>
            <option value="false">Inactif</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            {editingBanner ? 'Mettre à jour' : 'Ajouter'}
          </button>

          {editingBanner && (
            <button
              type="button"
              onClick={() => {
                setEditingBanner(null);
                reset();
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900">Bannières existantes</h3>
        <div className="mt-4 space-y-4">
          {banners.map((banner) => (
            <div key={banner.id} className="bg-white shadow rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="text-lg font-medium">{banner.title}</h4>
                  
                  {/* Aperçu du contenu */}
                  <div className="mt-2 p-3 bg-gray-50 rounded-md">
                    {isImageUrl(banner.content) ? (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">🖼️ Bannière image:</p>
                        <img 
                          src={banner.content} 
                          alt={banner.title}
                          className="max-h-20 rounded border"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                        <p className="text-sm text-red-500 hidden">
                          Erreur de chargement de l'image: {banner.content}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">📝 Bannière texte:</p>
                        <p className="text-gray-800 font-medium">{banner.content}</p>
                      </div>
                    )}
                  </div>

                  {banner.link_url && (
                    <a 
                      href={banner.link_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm mt-1 inline-block"
                    >
                      🔗 {banner.link_url}
                    </a>
                  )}
                  <div className="mt-2 text-sm text-gray-500">
                    <p>Du {format(new Date(banner.start_date), 'dd/MM/yyyy')} au {format(new Date(banner.end_date), 'dd/MM/yyyy')}</p>
                    <p>Statut: {banner.is_active ? '✅ Actif' : '❌ Inactif'}</p>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(banner)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id)}
                    className="text-red-600 hover:text-red-800"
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