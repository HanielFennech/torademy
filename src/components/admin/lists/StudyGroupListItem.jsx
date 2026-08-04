import React from 'react';
import { formatDateTime } from '../../../utils/dateUtils';

export function StudyGroupListItem({ group, book }) {
  return (
    <tr>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">
          {book?.name || 'Livre inconnu'}
        </div>
        {book?.author && (
          <div className="text-sm text-gray-500">
            par {book.author}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">{group.owner_name}</div>
        <div className="text-sm text-gray-500">{group.owner_email}</div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900">{group.objective}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {group.members?.length || 0} membres
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {formatDateTime(group.created_at)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <a
          href={`/study-group/${group.slug || group.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-900"
        >
          Voir
        </a>
      </td>
    </tr>
  );
}