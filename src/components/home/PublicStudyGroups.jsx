import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStudyGroups, useBooks } from '../../hooks/api';
import { useAuth } from '../../lib/auth/AuthContext';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { formatDate } from '../../utils/dateUtils';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

export function PublicStudyGroups() {
  const { studyGroups } = useStudyGroups();
  const { books } = useBooks();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);

  const displayedGroups = useMemo(() => {
    if (!studyGroups) return [];

    return studyGroups
      .filter(group => {
        if (group.is_public) return true;
        if (user && group.owner_email === user.email) return true;
        return false;
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [studyGroups, user]);

  if (!displayedGroups.length) return null;

  const visibleGroups = showAll ? displayedGroups : displayedGroups.slice(0, 3);

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden mb-8 max-w-5xl mx-auto">
      <div className="px-4 py-3 border-b flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img 
            src="https://torademy.com/Torademy/Images/studygroup.png" 
            alt="Icône groupe"
            className="w-6 h-6"
          />
          <h2 className="text-lg font-semibold">{t('studyGroup.title')}</h2>
        </div>
        {displayedGroups.length > 3 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
          >
            {showAll ? t('studyGroup.viewLess') : t('studyGroup.viewAll')}
            <ChevronDownIcon 
              className={`w-4 h-4 ml-1 transform transition-transform ${showAll ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      <div className="p-4">
        <div className={`gap-4 ${showAll ? 'flex flex-wrap' : 'flex overflow-x-auto'} pb-2`}>
          {visibleGroups.map(group => {
            const book = books?.find(b => b.id === group.book_id);
            const isOwner = user?.email === group.owner_email;
            const isOngoing = group.end_date && new Date(group.end_date) > new Date();
            const memberCount = group.members?.length || 0;

            return (
              <Link
                key={group.id}
                to={`/study-group/${group.slug || group.id}`}
                className="flex-none w-[280px] bg-white border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900 line-clamp-1">
                        {book?.name || t('studyGroup.unknownBook')}
                      </h3>
                      <div className="flex gap-1">
                        {!group.is_public && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {t('studyGroup.private')}
                          </span>
                        )}
                        {isOwner && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {t('studyGroup.creator')}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {group.objective}
                    </p>

                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <span>
                        {memberCount} {memberCount !== 1 ? t('studyGroup.members') : t('studyGroup.member')}
                      </span>
                      <span>
                        {formatDate(group.created_at)}
                      </span>
                    </div>
                  </div>

                  {group.end_date && (
                    <div className="mt-3 text-xs">
                      <span className={`px-2 py-1 rounded-full ${isOngoing ? 'text-orange-600 bg-orange-50' : 'text-red-600 bg-red-50'}`}>
                        ⏰ {isOngoing ? `${t('studyGroup.endsOn')} ${new Date(group.end_date).toLocaleDateString('fr-FR')}` : t('studyGroup.completed')}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 mt-2">
                    {t('studyGroup.createdBy')} {isOwner ? t('studyGroup.you') : group.owner_name}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
