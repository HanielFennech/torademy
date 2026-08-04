import React from 'react';
import { useStudyGroups } from '../../hooks/api/useStudyGroups';
import { StudyGroupList } from './lists/StudyGroupList';
import { StudyGroupStats } from './stats/StudyGroupStats';

export function StudyGroupManager() {
  const { studyGroups, loading } = useStudyGroups();

  if (loading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <StudyGroupStats studyGroups={studyGroups} />
      <StudyGroupList studyGroups={studyGroups} />
    </div>
  );
}