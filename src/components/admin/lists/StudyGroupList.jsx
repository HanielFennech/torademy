import React from 'react';
import { StudyGroupListHeader } from './StudyGroupListHeader';
import { StudyGroupListItem } from './StudyGroupListItem';
import { useBooks } from '../../../hooks/api';

export function StudyGroupList({ studyGroups }) {
  const { books } = useBooks();

  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
          Groupes d'étude
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <StudyGroupListHeader />
            <tbody className="bg-white divide-y divide-gray-200">
              {studyGroups.map(group => (
                <StudyGroupListItem
                  key={group.id}
                  group={group}
                  book={books?.find(b => b.id === group.book_id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}