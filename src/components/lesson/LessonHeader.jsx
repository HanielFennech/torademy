import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LessonCompletionButton } from './LessonCompletionButton';
import {
  ArrowLeftIcon,
  PencilIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HomeIcon,
  ShareIcon,
  FlagIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../lib/auth/AuthContext';
import { ErrorReportForm } from '../ErrorReportForm';
import { supabase } from '../../lib/supabase/client';
import toast from 'react-hot-toast';
import { DownloadButton } from '../offline/DownloadButton';

export function LessonHeader({
  lesson,
  book,
  theme,
  onBack,
  onHome,
  onPrevious,
  onNext,
  fromRecentLessons = false,
  onBookPrevious = null,
  onBookNext = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasRole } = useAuth();
  const isAdmin = hasRole('admin');

  const {
    fromStudyGroup,
    groupId,
    memberId,
    isCompleted: wasAlreadyCompleted = false,
  } = location.state || {};

  const [showReportForm, setShowReportForm] = useState(false);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [isCompleted, setIsCompleted] = useState(wasAlreadyCompleted);

  const handleEdit = () => {
    navigate('/admin/lessons', {
      state: { editLessonId: lesson.id },
    });
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/lesson/${lesson.slug || lesson.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Torademy - ${lesson.name}`,
          text: lesson.description || 'Découvrez ce cours sur Torademy',
          url: shareUrl,
        });
        toast.success('Cours partagé !');
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error sharing:', err);
          toast.error('Erreur lors du partage');
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Lien copié dans le presse-papier !');
      } catch (err) {
        console.error('Error copying to clipboard:', err);
        window.prompt('Copiez ce lien pour partager le cours :', shareUrl);
      }
    }
  };

  const handleMarkComplete = async () => {
    if (!groupId || !memberId) {
      toast.error('Informations du groupe manquantes');
      return;
    }

    setIsMarkingComplete(true);
    try {
      const { error } = await supabase
        .from('lesson_progress')
        .update({ completed_at: new Date().toISOString() })
        .eq('group_id', groupId)
        .eq('lesson_id', lesson.id)
        .eq('member_id', memberId);

      if (error) throw error;

      toast.success('Cours marqué comme terminé !');
      setIsCompleted(true);
    } catch (error) {
      console.error('Erreur mise à jour :', error);
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setIsMarkingComplete(false);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm border-b border-gray-200/80 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-2 sm:mb-3">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 active:scale-95"
              aria-label="Retour"
            >
              <ArrowLeftIcon className="h-5 w-5 text-gray-700" />
            </button>
            <button
              onClick={onHome}
              className="hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <HomeIcon className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
              <span className="hidden md:inline">Accueil</span>
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setShowReportForm(true)}
              className="inline-flex items-center p-2 sm:px-3 sm:py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 active:scale-95"
              title="Signaler un problème"
            >
              <FlagIcon className="h-4 w-4" />
              <span className="hidden lg:inline ml-2">Signaler</span>
            </button>

            <DownloadButton lesson={lesson} />

            <button
              onClick={handleShare}
              className="inline-flex items-center p-2 sm:px-3 sm:py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all duration-200 active:scale-95 shadow-sm"
              title="Partager"
            >
              <ShareIcon className="h-4 w-4" />
              <span className="hidden lg:inline ml-2">Partager</span>
            </button>

            <div className="flex-shrink-0">
              <LessonCompletionButton lesson={lesson} bookName={book?.name} />
            </div>

            {isAdmin && (
              <button
                onClick={handleEdit}
                className="hidden md:inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-all duration-200 shadow-sm"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                <span className="hidden lg:inline">Modifier</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2 sm:space-y-3">
          <div className="text-xs sm:text-sm text-gray-600 flex items-center gap-2 font-medium">
            {theme && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{theme.name}</span>}
            {theme && book && <span className="text-gray-400">›</span>}
            {book && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{book.name}</span>}
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-1 line-clamp-2">
                {lesson.name}
              </h1>
              {lesson.description && (
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-2">
                  {lesson.description}
                </p>
              )}
              {lesson.author && (
                <p className="text-xs text-gray-500 mt-1">
                  Par <span className="font-medium text-gray-700">{lesson.author}</span>
                </p>
              )}
              {lesson.tags && lesson.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {(Array.isArray(lesson.tags) ? lesson.tags : lesson.tags.split(',')).slice(0, 3).map((tag, index) => {
                    const trimmedTag = typeof tag === 'string' ? tag.trim() : tag;
                    return trimmedTag ? (
                      <span
                        key={index}
                        onClick={() => navigate(`/tag/${encodeURIComponent(trimmedTag)}`)}
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        <TagIcon className="h-3 w-3 mr-1" />
                        {trimmedTag}
                      </span>
                    ) : null;
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:min-w-[180px] flex-shrink-0">
              <div className="flex justify-between gap-2">
                <button
                  onClick={onPrevious}
                  disabled={!onPrevious}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-sm transition-all duration-200 ${
                    onPrevious
                      ? 'text-blue-600 bg-blue-50 hover:bg-blue-100 active:scale-95'
                      : 'text-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs">Préc.</span>
                </button>

                <button
                  onClick={onNext}
                  disabled={!onNext}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-sm transition-all duration-200 ${
                    onNext
                      ? 'text-blue-600 bg-blue-50 hover:bg-blue-100 active:scale-95'
                      : 'text-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                >
                  <span className="hidden sm:inline text-xs">Suiv.</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation dans le livre (si on vient des derniers cours) */}
              {fromRecentLessons && (onBookPrevious || onBookNext) && (
                <div className="flex justify-between border-t border-gray-200 pt-2 gap-2">
                  <button
                    onClick={onBookPrevious}
                    disabled={!onBookPrevious}
                    className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${
                      onBookPrevious
                        ? 'text-gray-600 hover:bg-gray-100'
                        : 'text-gray-300 cursor-not-allowed'
                    }`}
                    title="Cours précédent dans le livre"
                  >
                    <ChevronLeftIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Préc. (livre)</span>
                  </button>

                  <button
                    onClick={onBookNext}
                    disabled={!onBookNext}
                    className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${
                      onBookNext
                        ? 'text-gray-600 hover:bg-gray-100'
                        : 'text-gray-300 cursor-not-allowed'
                    }`}
                    title="Cours suivant dans le livre"
                  >
                    <span className="hidden sm:inline">Suiv. (livre)</span>
                    <ChevronRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showReportForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg">
            <ErrorReportForm
              onClose={() => setShowReportForm(false)}
              lessonId={lesson.id}
            />
          </div>
        </div>
      )}
    </div>
  );
}
