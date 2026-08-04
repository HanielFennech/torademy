import React from 'react';
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useLessonBySlugOrId } from '../hooks/useLessonBySlugOrId';
import { LessonViewer } from '../components/lesson/LessonViewer';
import { SEOHead } from '../components/seo/SEOHead';

export default function LessonPage() {
  const { slugOrId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const lessonFromState = location.state?.lesson ?? null;
  const lessonSlugOrId = slugOrId || searchParams.get('lesson') || lessonFromState?.id || lessonFromState?.slug;

  const { lesson: lessonFromApi, isLoading } = useLessonBySlugOrId(lessonSlugOrId);

  const currentLesson = lessonFromApi || lessonFromState;

  if (!lessonSlugOrId && !lessonFromState) {
    return <div className="p-6 text-center text-red-600">Leçon introuvable (id manquant)</div>;
  }

  if (isLoading && !currentLesson) {
    return <div className="p-6 text-center">Chargement...</div>;
  }
  
  if (!currentLesson) {
    return <div className="p-6 text-center text-red-600">Leçon introuvable ou masquée</div>;
  }
  

  const studyGroupInfo = location.state?.fromStudyGroup ? {
    groupId: location.state.groupId,
    memberId: location.state.memberId,
  } : null;

  return (
    <>
      <SEOHead
        pageType="lesson"
        pageId={currentLesson.id}
        defaultTitle={currentLesson.title}
        defaultDescription={currentLesson.summary || `Cours ${currentLesson.title} sur Torademy`}
        defaultKeywords={currentLesson.tags || []}
      />
      <LessonViewer
        lesson={currentLesson}
        onBack={() => navigate(-1)}
        onHome={() => navigate('/')}
        studyGroupInfo={studyGroupInfo}
      />
    </>
  );
}
