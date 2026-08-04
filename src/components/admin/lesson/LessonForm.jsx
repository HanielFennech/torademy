import React, { useCallback } from 'react';
import { FormField } from '../forms/FormField';
import { FormActions } from '../forms/FormActions';
import { BookSelect } from '../forms/BookSelect';
import { ChapterSelect } from '../forms/ChapterSelect';
import { TagAutocomplete } from './TagAutocomplete';
import { useAuthors } from '../../../hooks/api';
import { useLessonTags } from '../../../hooks/api/useLessonTags';
import { generateAutoTags } from '../../../utils/autoTagGenerator';

export function LessonForm({
  register,
  books,
  selectedBookId,
  isEditing,
  onCancel,
  lesson = null,
  watch,
  setValue
}) {
  const { authors, isLoading: authorsLoading } = useAuthors();
  const { tags: availableTags = [] } = useLessonTags(true); 

  const watchedTags = watch('tags') || ''; 

  // ✅ Amélioration de la logique de génération
  const handleAutoGenerateTags = useCallback(() => {
    const name = watch('name') || '';
    const summary = watch('summary') || '';
    const description = watch('description') || '';
    const textContent = watch('text') || '';
    
    // On combine les sources pour une analyse plus "intelligente"
    const fullContent = `${summary} ${description} ${textContent}`;

    // On passe availableTags pour que le module cherche aussi les tags existants dans le texte
    const generatedString = generateAutoTags(name, fullContent, availableTags);

    if (!generatedString) return;

    // Transformation en tableaux pour manipulation propre
    const existingTags = watchedTags.split(',').map(t => t.trim()).filter(Boolean);
    const newTags = generatedString.split(',').map(t => t.trim()).filter(Boolean);

    // Fusion sans doublons
    const merged = [...new Set([...existingTags, ...newTags])].join(', ');
    
    setValue('tags', merged, { shouldDirty: true, shouldValidate: true });
  }, [watch, setValue, watchedTags, availableTags]);

  return (
    <div className="space-y-4">
      <BookSelect
        register={register}
        books={books}
        required
      />

      {selectedBookId && (
        <>
          <ChapterSelect
            register={register}
            selectedBookId={selectedBookId}
          />

          <FormField
            label="Nom"
            id="name"
            register={register}
            required
          />

          <FormField
            label="Description"
            id="description"
            type="textarea"
            register={register}
            placeholder="Description du cours"
          />

          <FormField
            label="URL de l'image"
            id="image_url"
            type="url"
            register={register}
            placeholder="https://example.com/image.jpg"
          />

          <FormField
            label="Résumé (optionnel)"
            id="summary"
            type="textarea"
            register={register}
            placeholder="Résumé du cours..."
          />

          <FormField
            label="Texte (optionnel)"
            id="text"
            type="textarea"
            register={register}
            placeholder="Texte du cours en hébreu..."
          />

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Auteur
            </label>
            <select
              {...register('author_id')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value="">Sélectionner un auteur</option>
              {!authorsLoading && authors?.map(author => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
          </div>

          <FormField
            label="URL Audio (optionnel)"
            id="audio_url"
            register={register}
            placeholder="https://example.com/audio.mp3"
          />

          <FormField
            label="URLs PDF ou Sefaria (un par ligne, optionnel)"
            id="pdf_urls"
            type="textarea"
            register={register}
            placeholder="https://example.com/page1.pdf&#10;https://www.sefaria.org.il/Mesillat_Yesharim.1?lang=bi"
          />

          <FormField
            label="Ordre"
            id="order"
            type="number"
            register={register}
            required
          />

          {/* --- Section Tags --- */}
          <div className="border-t pt-4 mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (optionnel)
            </label>
            
            <button
              type="button"
              onClick={handleAutoGenerateTags}
              className="mb-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 shadow-sm transition-all active:scale-95"
            >
              <span>✨</span> Générer intelligemment
            </button>

            <TagAutocomplete
              value={watchedTags}
              onChange={(value) => setValue('tags', value)}
              availableTags={availableTags}
            />
            
            <p className="mt-2 text-xs text-gray-500 italic">
              L'IA analyse le titre, le résumé et la description pour suggérer des thématiques.
            </p>

            {availableTags.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Suggestions de votre bibliothèque :
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-gray-50/50 rounded-lg border border-dashed border-gray-300">
                  {availableTags.slice(0, 40).map(tag => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => {
                        const tagsArray = watchedTags.split(',').map(t => t.trim()).filter(Boolean);
                        if (!tagsArray.includes(tag)) {
                          setValue('tags', [...tagsArray, tag].join(', '));
                        }
                      }}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white text-indigo-600 border border-indigo-100 hover:border-indigo-400 hover:bg-indigo-50 transition-all shadow-sm"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <FormActions isEditing={isEditing} onCancel={onCancel} />
        </>
      )}
    </div>
  );
}