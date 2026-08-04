import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@headlessui/react';
import { useForm } from 'react-hook-form';
import { useCreateStudyGroup } from '../../hooks/useCreateStudyGroup';
import { ErrorMessage } from '../admin/common/ErrorMessage';
import { useBooksActiveForStudyGroups } from '../../hooks/useBooksWithLessons';
import { useAuth } from '../../lib/auth/AuthContext';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export function CreateStudyGroupModal({ isOpen, onClose, defaultObjective }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    defaultValues: {
      isPublic: 'false' // Défaut à privé pour plus de sécurité
    }
  });
  const { books = [] } = useBooksActiveForStudyGroups();
  const { createGroup, isCreating, error } = useCreateStudyGroup();
  const [submitError, setSubmitError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Pré-remplir les champs avec les données de l'utilisateur connecté
  useEffect(() => {
    if (isOpen) {
      if (user) {
        setValue('ownerName', user.name || '');
        setValue('ownerEmail', user.email || '');
      }
      setValue('isPublic', 'false'); // Toujours défaut à privé
      if (defaultObjective) {
        setValue('objective', defaultObjective);
      }
    }
  }, [user, isOpen, setValue, defaultObjective]);

  const filteredBooks = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return books.filter(book =>
      book.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [books, searchTerm]);

  const handleBookSelect = (book) => {
    setSelectedBook(book);
    setSearchTerm(book.name);
    setValue('bookId', book.id);
    setShowDropdown(false);
  };

  const handleBlur = () => {
    // Si le texte ne correspond à aucun livre, on vide la sélection
    const match = filteredBooks.find(b => b.name === searchTerm);
    if (!match) {
      setSelectedBook(null);
      setValue('bookId', '');
    }
    setShowDropdown(false);
  };

  const validateInput = (data) => {
    // Validation du nom
    if (!data.ownerName || data.ownerName.trim().length === 0) {
      setSubmitError("Veuillez entrer un nom valide");
      return false;
    }
    
    if (data.ownerName.length > 50) {
      setSubmitError("Le nom ne doit pas dépasser 50 caractères");
      return false;
    }
    
    // Validation de l'email
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(data.ownerEmail)) {
      setSubmitError("Veuillez entrer une adresse email valide");
      return false;
    }
    
    if (data.ownerEmail.length > 100) {
      setSubmitError("L'email ne doit pas dépasser 100 caractères");
      return false;
    }
    
    // Validation de l'objectif
    if (!data.objective || data.objective.trim().length === 0) {
      setSubmitError("Veuillez définir un objectif pour le groupe");
      return false;
    }
    
    if (data.objective.length > 500) {
      setSubmitError("L'objectif ne doit pas dépasser 500 caractères");
      return false;
    }
    
    // Validation du livre
    if (!data.bookId) {
      setSubmitError("Veuillez sélectionner un livre");
      return false;
    }
    
    return true;
  };

  const onSubmit = async (data) => {
    try {
      setSubmitError(null);
      
      // Validation des données
      if (!validateInput(data)) {
        return;
      }
      
      // Sanitisation des entrées
      const sanitizedData = {
        ...data,
        ownerName: data.ownerName.trim(),
        ownerEmail: data.ownerEmail.trim(),
        objective: data.objective.trim(),
        isPublic: data.isPublic === 'true',
        createdAt: new Date().toISOString()
      };
      
      // Ajouter la date de fin si elle est fournie
      if (data.endDate) {
        sanitizedData.endDate = new Date(data.endDate).toISOString();
      }
      
      const group = await createGroup(sanitizedData);
      onClose();
      navigate(`/study-group/${group.slug || group.id}`);
    } catch (error) {
      setSubmitError(error.message || 'Failed to create study group');
      console.error('Error creating study group:', error);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-lg w-full rounded bg-white p-6">
          <Dialog.Title className="text-lg font-medium leading-6 text-gray-900 mb-4">
            Créer un groupe d'étude
          </Dialog.Title>

          {(error || submitError) && (
            <ErrorMessage error={{ message: submitError || error.message }} />
          )}

          {books.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-4 mb-4">
              <p className="text-sm">
                Aucun livre n'est actuellement disponible pour créer des groupes d\'étude. 
                Contactez un administrateur pour activer des livres.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Recherche livre */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rechercher un livre
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  placeholder="Rechercher un livre disponible..."
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowDropdown(true);
                  }}
                  onBlur={handleBlur}
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  disabled={books.length === 0}
                  maxLength={100}
                />
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>

              {showDropdown && filteredBooks.length > 0 && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-60 overflow-auto">
                  {filteredBooks.map(book => (
                    <button
                      key={book.id}
                      type="button"
                      onMouseDown={() => handleBookSelect(book)} // onMouseDown pour éviter le blur
                      className="w-full text-left px-4 py-2 hover:bg-gray-50"
                    >
                      <div className="font-medium">{book.name}</div>
                      {book.description && (
                        <div className="text-sm text-gray-500">{book.description}</div>
                      )}
                      {book.author && (
                        <div className="text-sm text-gray-400">Par {book.author}</div>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Hidden input pour le formulaire */}
              <input
                type="hidden"
                {...register('bookId', { required: 'Veuillez sélectionner un livre' })}
              />
              {errors.bookId && (
                <p className="mt-1 text-sm text-red-600">{errors.bookId.message}</p>
              )}
            </div>

            {/* Nom - Masqué si connecté */}
            {!user && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Votre nom</label>
                <input
                  type="text"
                  {...register('ownerName', {
                    required: 'Veuillez entrer votre nom',
                    maxLength: {
                      value: 50,
                      message: 'Le nom ne doit pas dépasser 50 caractères'
                    },
                    pattern: {
                      value: /^[a-zA-Z0-9À-ÿ\s\-'.@_]+$/,
                      message: 'Le nom contient des caractères non autorisés'
                    }
                  })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  maxLength={50}
                />
                {errors.ownerName && (
                  <p className="mt-1 text-sm text-red-600">{errors.ownerName.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">50 caractères maximum</p>
              </div>
            )}

            {/* Email - Masqué si connecté */}
            {!user && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Votre email</label>
                <input
                  type="email"
                  {...register('ownerEmail', {
                    required: 'Veuillez entrer votre email',
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                      message: "Adresse email invalide"
                    },
                    maxLength: {
                      value: 100,
                      message: "L'email ne doit pas dépasser 100 caractères"
                    }
                  })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  maxLength={100}
                />
                {errors.ownerEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.ownerEmail.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">100 caractères maximum</p>
              </div>
            )}

            {/* Objectif */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Objectif du groupe</label>
              <textarea
                {...register('objective', { 
                  required: 'Veuillez définir un objectif',
                  maxLength: {
                    value: 500,
                    message: "L'objectif ne doit pas dépasser 500 caractères"
                  }
                })}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                placeholder="Ex: Étudier un chapitre par semaine..."
                maxLength={500}
              />
              {errors.objective && (
                <p className="mt-1 text-sm text-red-600">{errors.objective.message}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">500 caractères maximum</p>
            </div>

            {/* Date de fin d'étude */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Date et heure de fin d'étude (optionnel)</label>
              <input
                type="datetime-local"
                {...register('endDate')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                min={new Date().toISOString().slice(0, 16)}
              />
              <p className="mt-1 text-sm text-gray-500">
                Si vous fixez une date limite, un compteur de temps sera affiché aux membres du groupe
              </p>
            </div>
            {/* Visibilité */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Visibilité du groupe</label>
              <select
                {...register('isPublic')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              >
                <option value="false">Privé (accessible uniquement par lien) - Recommandé</option>
                <option value="true">Public (visible sur la page d'accueil)</option>
              </select>
              <p className="mt-1 text-sm text-gray-500">
                <strong>Recommandation :</strong> Les groupes privés offrent plus de sécurité et de contrôle. 
                Vous pourrez toujours partager le lien avec les personnes de votre choix.
              </p>
            </div>

            {/* Boutons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isCreating || books.length === 0}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isCreating ? 'Création...' : 'Créer le groupe'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}