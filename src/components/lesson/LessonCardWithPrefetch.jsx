import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { prefetchLessonPage } from '../../hooks/useLessonPageData';
import { LessonCard } from './LessonCard';

export function LessonCardWithPrefetch({ lesson, ...props }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleMouseEnter = () => {
    if (lesson?.id) {
      prefetchLessonPage(lesson.id, queryClient);
    }
  };

  const handleClick = () => {
    if (lesson?.slug) {
      navigate(`/lesson/${lesson.slug}`, { state: { lesson } });
    } else if (lesson?.id) {
      navigate(`/lesson/${lesson.id}`, { state: { lesson } });
    }
  };

  return (
    <div onMouseEnter={handleMouseEnter} onClick={handleClick}>
      <LessonCard lesson={lesson} {...props} />
    </div>
  );
}
