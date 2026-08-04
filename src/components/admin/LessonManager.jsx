import React, { useRef, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useBooks } from '../../hooks/api';
import { supabase } from '../../lib/supabase/client';
import { SearchInput } from './search/SearchInput';
import { useSearch } from './search/useSearch';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';
import { LessonForm } from './lesson/LessonForm';
import { LessonList } from './lesson/LessonList';
import { LessonPreview } from './LessonPreview';
import { useLessonTags } from '../../hooks/api/useLessonTags';
import { generateAutoTags, cleanTags } from '../../utils/tagGenerator';
import { useVectorSearch } from '../../hooks/useVectorSearch';

export default function LessonManager() {
  const location = useLocation();
  const { register, handleSubmit, reset, watch, setValue } = useForm();
  const [editingLesson, setEditingLesson] = useState(null);
  const [previewLesson, setPreviewLesson] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [lessons, setLessons] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const selectedBookId = watch('book_id');
  const formRef = useRef(null);

  const { books = [] } = useBooks();
  const { searchTerm, setSearchTerm, filteredItems: filteredLessons = [] } = useSearch(
    lessons,
    ['name', 'description', 'author']
  );
  const { addTagToLesson, removeTagFromLesson } = useLessonTags();
  const { generateEmbeddings } = useVectorSearch();

  // Load a specific lesson if coming from LessonViewer
  useEffect(() => {
    const editLessonId = location.state?.editLessonId;
    if (editLessonId) {
      setIsLoading(true);
      supabase
        .from('lessons')
        .select('*')
        .eq('id', editLessonId)
        .single()
        .then(({ data, error }) => {
          if (error) throw error;
          if (data) {
            setLessons([data]);
            handleEdit(data);
            setValue('book_id', data.book_id);
          }
        })
        .catch(err => {
          console.error('Error fetching lesson:', err);
          setError(err.message);
        })
        .finally(() => {
          setIsLoading(false);
          window.history.replaceState({}, document.title);
        });
    }
  }, [location.state]);

  // Load lessons when a book is selected
  useEffect(() => {
    if (!selectedBookId) {
      setLessons([]);
      return;
    }

    setIsLoading(true);
    supabase
      .from('lessons')
      .select('*')
      .eq('book_id', selectedBookId)
      .order('order', { ascending: true })
      .then(({ data, error }) => {
        if (error) throw error;
        setLessons(data || []);
      })
      .catch(err => {
        console.error('Error fetching lessons:', err);
        setError(err.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [selectedBookId]);

  const onSubmit = async (data) => {
    try {
      setError(null);
      const { tags, ...dataWithoutTags } = data;
      
      // Traiter les tags manuels uniquement
      let finalTags = [];
      if (tags && tags.trim()) {
        finalTags = cleanTags(tags.split(',').map(tag => tag.trim()).filter(Boolean));
      }
      
      const formattedData = {
        ...dataWithoutTags,
        order: parseInt(data.order, 10),
        chapter_id: data.chapter_id || null,
        pdf_urls: data.pdf_urls ? data.pdf_urls.split('\n').filter(Boolean) : [],
        audio_url: data.audio_url || null,
        author: data.author || null,
        author_id: data.author_id || null,
        book_id: selectedBookId
      };

      if (editingLesson) {
        const { error: updateError } = await supabase
          .from('lessons')
          .update(formattedData)
          .eq('id', editingLesson.id);

        if (updateError) throw updateError;

        // Handle tags
        if (finalTags.length > 0) {
          // Remove existing tags for this lesson
          await supabase
            .from('lesson_tags')
            .delete()
            .eq('lesson_id', editingLesson.id);
          
          // Add new tags
          const tagInserts = finalTags.map(tag => ({
              lesson_id: editingLesson.id,
              tag_name: tag
            }));
            
            await supabase
              .from('lesson_tags')
              .insert(tagInserts);
        }
        // Fetch the updated lesson to ensure we have the latest data
        const { data: updatedLesson, error: fetchError } = await supabase
          .from('lessons')
          .select('*')
          .eq('id', editingLesson.id)
          .single();

        if (fetchError) throw fetchError;

        setSuccessMessage('Cours mis à jour avec succès');
        setEditingLesson(null);

        // Update the lesson in the list
        setLessons(prev =>
          prev.map(l => l.id === editingLesson.id ? updatedLesson : l)
        );

        if (previewLesson?.id === editingLesson.id) {
          setPreviewLesson(updatedLesson);
        }

        // Générer l'embedding automatiquement
        try {
          await generateEmbeddings([editingLesson.id], 1);
        } catch (embError) {
          console.error('Error generating embedding:', embError);
        }
      } else {
        const { data: newLesson, error: createError } = await supabase
          .from('lessons')
          .insert([formattedData])
          .select()
          .single();

        if (createError) throw createError;
        setSuccessMessage('Cours créé avec succès');
        // Handle tags for new lesson
        if (finalTags.length > 0) {
          const tagInserts = finalTags.map(tag => ({
              lesson_id: newLesson.id,
              tag_name: tag
            }));

            await supabase
              .from('lesson_tags')
              .insert(tagInserts);
        }

        setLessons(prev => [...prev, newLesson]);
        setPreviewLesson(newLesson);

        // Générer l'embedding automatiquement pour la nouvelle leçon
        try {
          await generateEmbeddings([newLesson.id], 1);
        } catch (embError) {
          console.error('Error generating embedding:', embError);
        }
      }
      
      reset();
      setShowForm(false);
    } catch (error) {
      console.error('Error saving lesson:', error);
      setError(error.message);
    }
  };

  const handleEdit = (lesson) => {
    setEditingLesson(lesson);
    setValue('book_id', lesson.book_id);
    setValue('name', lesson.name);
    setValue('description', lesson.description);
    setValue('audio_url', lesson.audio_url);
    setValue('pdf_urls', Array.isArray(lesson.pdf_urls) ? lesson.pdf_urls.join('\n') : '');
    setValue('order', lesson.order);
    setValue('author', lesson.author);
    setValue('author_id', lesson.author_id);
    setValue('image_url', lesson.image_url);
    setValue('chapter_id', lesson.chapter_id);
    setValue('text', lesson.text);
    setValue('summary', lesson.summary);
    
    // Load existing tags for this lesson
    supabase
      .from('lesson_tags')
      .select('tag_name')
      .eq('lesson_id', lesson.id)
      .then(({ data }) => {
        const tags = data?.map(t => t.tag_name).join(', ') || '';
        setValue('tags', tags);
      });
    
    setShowForm(true);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
      try {
        const { error } = await supabase
          .from('lessons')
          .delete()
          .eq('id', id);

        if (error) throw error;
        setSuccessMessage('Cours supprimé avec succès');
        setLessons(prev => prev.filter(l => l.id !== id));
        
        if (previewLesson?.id === id) {
          setPreviewLesson(null);
        }
      } catch (error) {
        console.error('Error deleting lesson:', error);
        setError(error.message);
      }
    }
  };

  const handlePreview = (lesson) => {
    setPreviewLesson(lesson);
  };

  if (isLoading && !editingLesson) {
    return <LoadingSpinner />;
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      <AdminHeader title="Gérer les cours">
        <ErrorMessage error={error} />
        <SuccessMessage message={successMessage} />
        
        <SearchInput 
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Rechercher un cours..."
        />
        
        {showForm && (
          <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="mt-5">
            <LessonForm
              register={register}
              watch={watch}
              setValue={setValue}
              books={books}
              selectedBookId={selectedBookId}
              isEditing={!!editingLesson}
              onCancel={() => {
                setEditingLesson(null);
                setShowForm(false);
                reset();
              }}
            />
          </form>
        )}

        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-900">Cours existants</h4>
          <LessonList
            lessons={filteredLessons}
            books={books}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onPreview={handlePreview}
          />
          
          {!showForm && (
            <button
              onClick={() => {
                setShowForm(true);
                setEditingLesson(null);
                reset();
                formRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mt-4 w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Ajouter un cours
            </button>
          )}
        </div>
      </AdminHeader>

      <div className="sticky top-4">
        <LessonPreview lesson={previewLesson} />
      </div>
    </div>
  );
}