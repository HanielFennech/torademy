import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../lib/auth/AuthContext';

export function useUserStudyGroupLessons() {
  const { user } = useAuth();

  const { data: studyGroupLessons = [], isLoading, error } = useQuery({
    queryKey: ['userStudyGroupLessons', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .rpc('get_user_study_group_lessons', {
          p_user_id: user.id
        });

      if (error) {
        console.error('Error fetching user study group lessons:', error);
        throw error;
      }

      const groupedData = {};

      (data || []).forEach(lesson => {
        if (!groupedData[lesson.group_id]) {
          groupedData[lesson.group_id] = {
            groupId: lesson.group_id,
            groupSlug: lesson.group_slug,
            groupName: lesson.group_name,
            groupCreatedAt: lesson.group_created_at,
            bookId: lesson.book_id,
            bookName: lesson.book_name,
            ownerName: lesson.owner_name,
            memberCount: lesson.member_count,
            lessons: []
          };
        }

        groupedData[lesson.group_id].lessons.push({
          lessonId: lesson.lesson_id,
          lessonName: lesson.lesson_name,
          lessonOrder: lesson.lesson_order,
          chapterName: lesson.chapter_name,
          isCompleted: lesson.is_completed,
          completedAt: lesson.completed_at,
          isClaimedByOthers: lesson.is_claimed_by_others,
          claimedByName: lesson.claimed_by_name,
          isCompletedBySomeone: lesson.is_completed_by_someone,
          isClaimedByMe: lesson.is_claimed_by_me
        });
      });

      return Object.values(groupedData).sort((a, b) =>
        new Date(b.groupCreatedAt) - new Date(a.groupCreatedAt)
      );
    },
    enabled: !!user,
    staleTime: 2 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000
  });

  const getNextLessonToStudy = (groupId) => {
    const group = studyGroupLessons.find(g => g.groupId === groupId);
    if (!group) return null;

    return group.lessons.find(
      lesson => !lesson.isCompleted && !lesson.isClaimedByOthers
    );
  };

  const getMyNextLessonToStudy = (groupId) => {
    const group = studyGroupLessons.find(g => g.groupId === groupId);
    if (!group) return null;

    return group.lessons.find(
      lesson => lesson.isClaimedByMe && !lesson.isCompleted
    );
  };

  const getCompletedLessonsCount = (groupId) => {
    const group = studyGroupLessons.find(g => g.groupId === groupId);
    if (!group) return 0;

    return group.lessons.filter(lesson => lesson.isCompleted).length;
  };

  const getClaimedLessonsCount = (groupId) => {
    const group = studyGroupLessons.find(g => g.groupId === groupId);
    if (!group) return 0;

    return group.lessons.filter(
      lesson => !lesson.isCompleted && lesson.isClaimedByOthers
    ).length;
  };

  const getMyClaimedLessonsCount = (groupId) => {
    const group = studyGroupLessons.find(g => g.groupId === groupId);
    if (!group) return 0;

    return group.lessons.filter(
      lesson => lesson.isCompleted || (!lesson.isClaimedByOthers && lesson.isCompleted === false)
    ).length;
  };

  const getGroupCompletionStats = (groupId) => {
    const group = studyGroupLessons.find(g => g.groupId === groupId);
    if (!group) return { myCompleted: 0, myClaimed: 0, groupCompleted: 0, total: 0 };

    // Cours que MOI j'ai terminés
    const myCompleted = group.lessons.filter(lesson => lesson.isCompleted).length;

    // Cours que MOI j'ai pris (claim = j'ai un enregistrement dans lesson_progress)
    const myClaimed = group.lessons.filter(lesson => lesson.isClaimedByMe).length;

    // Cours terminés par N'IMPORTE QUI dans le groupe
    const groupCompleted = group.lessons.filter(
      lesson => lesson.isCompletedBySomeone
    ).length;

    const total = group.lessons.length;

    return { myCompleted, myClaimed, groupCompleted, total };
  };

  return {
    studyGroupLessons,
    isLoading,
    error,
    getNextLessonToStudy,
    getMyNextLessonToStudy,
    getCompletedLessonsCount,
    getClaimedLessonsCount,
    getMyClaimedLessonsCount,
    getGroupCompletionStats
  };
}
