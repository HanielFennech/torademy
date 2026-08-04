import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStudyGroups } from '../../hooks/useUserStudyGroups';
import { useAuth } from '../../lib/auth/AuthContext';
import { motion } from 'framer-motion';
import { 
  UserGroupIcon, 
  PlusIcon, 
  ArrowRightIcon,
  CalendarIcon,
  UsersIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export function UserStudyGroups({ onCreateGroup }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { userGroups, isLoading, leaveGroup } = useUserStudyGroups();
  
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(null);
  const [leavingGroupId, setLeavingGroupId] = useState(null);

  const handleLeaveGroup = async (groupId, groupName) => {
    setLeavingGroupId(groupId);
    try {
      await leaveGroup(groupId);
      toast.success(`Vous avez quitté le groupe "${groupName}"`);
      setShowLeaveConfirm(null);
    } catch (error) {
      console.error('Error leaving group:', error);
      toast.error('Erreur lors de la sortie du groupe');
    } finally {
      setLeavingGroupId(null);
    }
  };

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <UserGroupIcon className="h-6 w-6 mr-2" />
          Mes groupes d'étude
          {userGroups.length > 0 && (
            <span className="ml-2 bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full">
              {userGroups.length}
            </span>
          )}
        </h2>
        
        <button
          onClick={onCreateGroup}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Créer un groupe
        </button>
      </div>

      {userGroups.length === 0 ? (
        <div className="text-center py-8">
          <UserGroupIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun groupe d'étude</h3>
          <p className="text-gray-600 mb-4">
            Rejoignez ou créez un groupe pour étudier avec d'autres personnes
          </p>
          <button
            onClick={onCreateGroup}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Créer mon premier groupe
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userGroups.map((group, index) => {
            const isOngoing = group.end_date && new Date(group.end_date) > new Date();
            const isOwner = user.email === group.owner_email;
            
            return (
              <motion.div
                key={group.group_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 mb-1">
                      {group.book_name}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {group.objective}
                    </p>
                  </div>
                  
                  <div className="flex gap-1 ml-2">
                    {isOwner && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Créateur
                      </span>
                    )}
                    {!group.is_public && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Privé
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-1">
                    <UsersIcon className="h-4 w-4" />
                    <span>{group.member_count} membre{group.member_count > 1 ? 's' : ''}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <CalendarIcon className="h-4 w-4" />
                    <span>Rejoint le {format(new Date(group.joined_at), 'dd MMM', { locale: fr })}</span>
                  </div>
                </div>

                {group.end_date && (
                  <div className="mb-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      isOngoing 
                        ? 'text-orange-600 bg-orange-50 border border-orange-200' 
                        : 'text-red-600 bg-red-50 border border-red-200'
                    }`}>
                      ⏰ {isOngoing 
                        ? `Fin le ${format(new Date(group.end_date), 'dd MMM yyyy', { locale: fr })}` 
                        : 'Terminé'
                      }
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => navigate(`/study-group/${group.slug || group.group_id}`)}
                    className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    Voir le groupe
                    <ArrowRightIcon className="h-4 w-4 ml-1" />
                  </button>
                  
                 
                </div>

                {showLeaveConfirm === group.group_id && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-yellow-800 mb-3">
                          Êtes-vous sûr de vouloir quitter ce groupe ? Cette action est irréversible.
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleLeaveGroup(group.group_id, group.book_name)}
                            disabled={leavingGroupId === group.group_id}
                            className="px-3 py-1 text-sm font-medium text-white bg-red-600 rounded hover:bg-red-700 disabled:opacity-50"
                          >
                            {leavingGroupId === group.group_id ? 'Sortie...' : 'Confirmer'}
                          </button>
                          <button
                            onClick={() => setShowLeaveConfirm(null)}
                            className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
