import React from 'react';
import { UsersIcon, BookOpenIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export function StudyGroupStats({ studyGroups }) {
  const stats = React.useMemo(() => {
    const totalMembers = studyGroups.reduce((sum, group) => 
      sum + (group.members?.length || 0), 0
    );

    const totalProgress = studyGroups.reduce((sum, group) => {
      const completedLessons = Object.values(group.lesson_progress || {})
        .reduce((total, members) => total + members.length, 0);
      return sum + completedLessons;
    }, 0);

    return {
      groups: studyGroups.length,
      members: totalMembers,
      progress: totalProgress
    };
  }, [studyGroups]);

  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
          Statistiques des groupes d'étude
        </h3>

        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="bg-blue-50 px-4 py-5 sm:p-6 rounded-lg">
            <dt className="flex items-center text-sm font-medium text-blue-800">
              <BookOpenIcon className="h-5 w-5 mr-2" />
              Groupes actifs
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-blue-900">
              {stats.groups}
            </dd>
          </div>

          <div className="bg-green-50 px-4 py-5 sm:p-6 rounded-lg">
            <dt className="flex items-center text-sm font-medium text-green-800">
              <UsersIcon className="h-5 w-5 mr-2" />
              Membres total
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-green-900">
              {stats.members}
            </dd>
          </div>

          <div className="bg-indigo-50 px-4 py-5 sm:p-6 rounded-lg">
            <dt className="flex items-center text-sm font-medium text-indigo-800">
              <CheckCircleIcon className="h-5 w-5 mr-2" />
              Leçons complétées
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-indigo-900">
              {stats.progress}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}