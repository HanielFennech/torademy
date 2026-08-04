import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStudyGroups } from '../../hooks/useUserStudyGroups';
import { useAuth } from '../../lib/auth/AuthContext';
import { supabase } from '../../lib/supabase/client';
import { motion } from 'framer-motion';
import {
  UserGroupIcon,
  MagnifyingGlassIcon,
  ArrowRightIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export function QuickJoinGroup() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { joinGroupWithEmail, isJoining } = useUserStudyGroups();
  const [groupUrl, setGroupUrl] = useState('');
  const [showForm, setShowForm] = useState(false);

  const extractGroupId = (url) => {
    try {
      // Extraire l'ID ou le slug du groupe depuis l'URL (UUID ou slug)
      const match = url.match(/\/study-group\/([a-zA-Z0-9-]+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();

    if (!groupUrl.trim()) {
      toast.error('Veuillez entrer un lien de groupe');
      return;
    }

    const groupIdOrSlug = extractGroupId(groupUrl);
    if (!groupIdOrSlug) {
      toast.error('Lien de groupe invalide');
      return;
    }

    try {
      // Resolve slug to UUID if needed
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(groupIdOrSlug);
      let groupId = groupIdOrSlug;

      if (!isUUID) {
        // It's a slug, we need to get the actual UUID
        const { data: group, error } = await supabase
          .from('study_groups')
          .select('id')
          .eq('slug', groupIdOrSlug)
          .single();

        if (error || !group) {
          toast.error('Groupe introuvable');
          return;
        }

        groupId = group.id;
      }

      await joinGroupWithEmail({
        groupId,
        name: user.name || user.email,
        phone: ''
      });

      toast.success('Vous avez rejoint le groupe !');
      setGroupUrl('');
      setShowForm(false);
      navigate(`/study-group/${groupIdOrSlug}`);
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error('Erreur lors de l\'adhésion au groupe');
    }
  };

  if (!user) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <UserGroupIcon className="h-6 w-6 mr-2" />
          Rejoindre un groupe
        </h2>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          {showForm ? 'Annuler' : 'Rejoindre'}
        </button>
      </div>

      {showForm ? (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          onSubmit={handleJoinGroup}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lien du groupe d'étude
            </label>
            <div className="relative">
              <input
                type="url"
                value={groupUrl}
                onChange={(e) => setGroupUrl(e.target.value)}
                placeholder="https://torademy.com/study-group/..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Collez le lien du groupe d'étude que vous souhaitez rejoindre
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isJoining || !groupUrl.trim()}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {isJoining ? 'Adhésion...' : 'Rejoindre le groupe'}
            </button>
          </div>
        </motion.form>
      ) : (
        <div className="text-center py-4">
          <p className="text-gray-600 mb-4">
            Vous avez reçu un lien d'invitation à un groupe d'étude ? Rejoignez-le facilement ici.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <MagnifyingGlassIcon className="h-4 w-4" />
            <span>Collez simplement le lien du groupe</span>
            <ArrowRightIcon className="h-4 w-4" />
            <span>Rejoignez automatiquement</span>
          </div>
        </div>
      )}
    </div>
  );
}