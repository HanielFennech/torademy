import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@headlessui/react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useBooks } from '../../hooks/api';
import { useSederYomi } from '../../hooks/useSederYomi';
import { ErrorMessage } from '../admin/common/ErrorMessage';
import { useBooksWithLessons } from '../../hooks/useBooksWithLessons';
import { MagnifyingGlassIcon, XMarkIcon, BookOpenIcon } from '@heroicons/react/24/outline';

// IDs des ouvrages principaux pour le mode classique
const CLASSIC_BOOKS = {
  HOK_LEISRAEL: '49bab7c1-4100-4994-bf80-72ce37f12cf1',
  DAF_YOMI_THEME: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
  MICHNA_BEROURA: 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'
};

export function SederYomiSetup({ onClose }) {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm();
  const { books } = useBooks();
  const { bookIds: booksWithLessons } = useBooksWithLessons();
  const { subscription, createSubscription, isCreating, error } = useSederYomi();
  const [submitError, setSubmitError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [customSelectedBooks, setCustomSelectedBooks] = useState([]);
  const [studyDays, setStudyDays] = useState([0,1,2,3,4,5,6]); // Tous les jours par défaut
  const [type, setType] = useState('classic');

  // État pour les livres classiques (par défaut tous cochés)
  const [classicBooks, setClassicBooks] = useState({
    hokLeisrael: true,
    dafYomi: true,
    michnaBeroura: true
  });

  // Initialiser les valeurs à partir de l'abonnement existant
  useEffect(() => {
    if (subscription) {
      setType(subscription.type || 'classic');
      
      if (subscription.study_days) {
        setStudyDays(subscription.study_days);
      }
      
      if (subscription.type === 'custom' && subscription.book_ids) {
        setCustomSelectedBooks(subscription.book_ids);
      } else if (subscription.type === 'classic' && subscription.classic_books) {
        // Initialiser les livres classiques en fonction des book_ids existants
        const hasHokLeisrael = subscription.classic_books?.hokLeisrael === true;
        const hasDafYomi = subscription.classic_books?.dafYomi === true;
        const hasMichnaBeroura = subscription.classic_books?.michnaBeroura === true;
        
        setClassicBooks({
          hokLeisrael: hasHokLeisrael !== false,
          dafYomi: hasDafYomi !== false,
          michnaBeroura: hasMichnaBeroura !== false
        });
      }
    }
  }, [subscription]);

  const filteredBooks = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return books?.filter(book =>
      booksWithLessons.includes(book.id) &&
      book.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !customSelectedBooks.includes(book.id)
    ).slice(0, 10) || [];
  }, [books, booksWithLessons, searchTerm, customSelectedBooks]);

  const handleBookSelect = (book) => {
    setCustomSelectedBooks(prev => [...prev, book.id]);
    setSearchTerm('');
    setShowDropdown(false);
  };

  const removeBook = (bookId) => {
    setCustomSelectedBooks(prev => prev.filter(id => id !== bookId));
  };

  // Obtenir les livres sélectionnés avec leurs détails
  const selectedBooksDetails = useMemo(() => {
    return customSelectedBooks.map(bookId => 
      books?.find(book => book.id === bookId)
    ).filter(Boolean);
  }, [customSelectedBooks, books]);

  // Gestion spéciale pour Daf Yomi
  const handleClassicBookToggle = (bookKey) => {
    setClassicBooks(prev => {
      const newState = { ...prev, [bookKey]: !prev[bookKey] };
      
      // Si on décoche Daf Yomi, décocher vendredi (5) et samedi (6)
      if (bookKey === 'dafYomi' && !newState.dafYomi) {
        setStudyDays(prevDays => prevDays.filter(day => day !== 5 && day !== 6));
      }
      
      return newState;
    });
  };

  const days = [
    { value: 0, label: 'Dimanche' },
    { value: 1, label: 'Lundi' },
    { value: 2, label: 'Mardi' },
    { value: 3, label: 'Mercredi' },
    { value: 4, label: 'Jeudi' },
    { value: 5, label: 'Vendredi' },
    { value: 6, label: 'Samedi' }
  ];

  const toggleDay = (dayValue) => {
    setStudyDays(prev => 
      prev.includes(dayValue)
        ? prev.filter(d => d !== dayValue)
        : [...prev, dayValue]
    );
  };

  const onSubmit = async () => {
    try {
      let finalBookIds = [];
      
      if (type === 'classic') {
        // Pour le mode classique, on utilise les IDs spécifiés
        if (classicBooks.hokLeisrael) {
          finalBookIds.push(CLASSIC_BOOKS.HOK_LEISRAEL);
        }
        if (classicBooks.michnaBeroura) {
          finalBookIds.push(CLASSIC_BOOKS.MICHNA_BEROURA);
        }
        // Pour Daf Yomi, on stocke l'ID du thème
        if (classicBooks.dafYomi) {
          finalBookIds.push(CLASSIC_BOOKS.DAF_YOMI_THEME);
        }
      } else {
        // Pour le mode personnalisé, on utilise les livres sélectionnés
        finalBookIds = customSelectedBooks;
      }

      await createSubscription({
        type,
        book_ids: finalBookIds,
        study_days: studyDays,
        classic_books: type === 'classic' ? classicBooks : null
      });
      
      // Fermer le modal après la création réussie
      onClose();
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto"
    >
      <h2 className="text-2xl font-bold mb-6">Configurer votre Seder Yomi</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Sélection du type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Type de Seder Yomi
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${
              type === 'classic' 
                ? 'border-blue-600 bg-blue-50' 
                : 'border-gray-300 bg-white hover:bg-gray-50'
            }`}>
              <input
                type="radio"
                name="type"
                value="classic"
                checked={type === 'classic'}
                onChange={(e) => setType(e.target.value)}
                className="sr-only"
              />
              <div className="flex-1">
                <div className="flex items-center">
                  <div className="text-sm">
                    <div className="font-medium text-gray-900">Mode Classique</div>
                    <div className="text-gray-500">
                      Hok LeIsrael, Daf Yomi, Michna Broura
                    </div>
                  </div>
                </div>
              </div>
              {type === 'classic' && (
                <div className="shrink-0 text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </label>

            <label className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${
              type === 'custom' 
                ? 'border-blue-600 bg-blue-50' 
                : 'border-gray-300 bg-white hover:bg-gray-50'
            }`}>
              <input
                type="radio"
                name="type"
                value="custom"
                checked={type === 'custom'}
                onChange={(e) => setType(e.target.value)}
                className="sr-only"
              />
              <div className="flex-1">
                <div className="flex items-center">
                  <div className="text-sm">
                    <div className="font-medium text-gray-900">Mode Personnalisé</div>
                    <div className="text-gray-500">
                      Choisissez vos propres livres
                    </div>
                  </div>
                </div>
              </div>
              {type === 'custom' && (
                <div className="shrink-0 text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Configuration classique */}
        {type === 'classic' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ouvrages d'étude classiques
          </label>
          <div className="space-y-3 bg-blue-50 p-4 rounded-lg">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={classicBooks.hokLeisrael}
                onChange={() => handleClassicBookToggle('hokLeisrael')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="font-medium">Hok LeIsrael</span>
              <span className="text-sm text-gray-600">(Étude quotidienne de la Torah)</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={classicBooks.dafYomi}
                onChange={() => handleClassicBookToggle('dafYomi')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="font-medium">Daf Yomi</span>
              <span className="text-sm text-gray-600">(Page quotidienne du Talmud)</span>
            </label>
            
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={classicBooks.michnaBeroura}
                onChange={() => handleClassicBookToggle('michnaBeroura')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="font-medium">Michna Broura</span>
              <span className="text-sm text-gray-600">(Commentaire sur le Choulhan Aroukh)</span>
            </label>
          </div>
          
          {!classicBooks.dafYomi && (studyDays.includes(5) || studyDays.includes(6)) && (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                💡 Note : Le Daf Yomi n'est généralement pas étudié le vendredi et samedi. 
                Ces jours ont été automatiquement décochés.
              </p>
            </div>
          )}
        </div>
        )}

        {/* Configuration personnalisée */}
        {type === 'custom' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Sélectionner vos livres d'étude
            </label>
            
            {/* Livres déjà sélectionnés */}
            {selectedBooksDetails.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Livres sélectionnés ({selectedBooksDetails.length})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedBooksDetails.map(book => (
                    <div
                      key={book.id}
                      className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpenIcon className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">{book.name}</p>
                          {book.description && (
                            <p className="text-sm text-gray-600">{book.description}</p>
                          )}
                          {book.author && (
                            <p className="text-xs text-gray-500">Par {book.author}</p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBook(book.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="Retirer ce livre"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recherche de livres */}
            <div className="relative">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder="Rechercher un livre à ajouter..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>

              {/* Dropdown des résultats */}
              {showDropdown && filteredBooks.length > 0 && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-60 overflow-auto">
                  {filteredBooks.map(book => (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => handleBookSelect(book)}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">{book.name}</div>
                      {book.description && (
                        <div className="text-sm text-gray-500 mt-1">{book.description}</div>
                      )}
                      {book.author && (
                        <div className="text-xs text-gray-400 mt-1">Par {book.author}</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {customSelectedBooks.length === 0 && (
              <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <BookOpenIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Aucun livre sélectionné</p>
                <p className="text-xs">Recherchez et ajoutez des livres pour votre étude quotidienne</p>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Jours d'étude
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {days.map(day => (
              <label key={day.value} className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={studyDays.includes(day.value)}
                  onChange={() => toggleDay(day.value)}
                  className="h-4 w-4 text-blue-600"
                />
                <span>{day.label}</span>
              </label>
            ))}
          </div>
        </div>

        {(submitError || error) && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4">
            {submitError || error.message}
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isCreating || (type === 'custom' && customSelectedBooks.length === 0)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isCreating ? 'Création...' : subscription ? 'Mettre à jour' : 'Créer mon Seder Yomi'}
          </button>
        </div>
      </form>

      {/* Message d'aide pour le mode personnalisé */}
      {type === 'custom' && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">💡 Mode personnalisé</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Recherchez et sélectionnez les livres que vous souhaitez étudier</li>
            <li>• Vous pouvez ajouter autant de livres que vous voulez</li>
            <li>• Les cours seront distribués selon vos jours d'étude</li>
            <li>• Vous pouvez modifier votre sélection à tout moment</li>
          </ul>
        </div>
      )}
    </motion.div>
  );
}